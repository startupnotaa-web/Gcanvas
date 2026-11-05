/**
 * Camada de resiliência das chamadas de IA: timeout, retry com espera crescente
 * e fallback para outro modelo. Não importa o SDK: quem chama entrega uma função
 * `call(model, signal)`, o que deixa a lógica testável sem rede.
 */

export interface LlmOptions {
  /** Modelos em ordem de preferência. */
  models: string[];
  /** Tentativas por modelo (1 original + retries). */
  attemptsPerModel?: number;
  /** Tempo máximo de cada tentativa. */
  attemptTimeoutMs?: number;
  /** Tempo máximo somado de tudo. Deve ficar abaixo do maxDuration da função (60 s na Vercel). */
  totalBudgetMs?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  /** Nome da operação, só para o log. */
  label: string;
  log?: (msg: string, meta: Record<string, unknown>) => void;
  /** Injetáveis nos testes. */
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  random?: () => number;
}

export class AiUnavailableError extends Error {
  readonly statusCode = 503;
  readonly code = 'AI_UNAVAILABLE';
  readonly attempts: Array<{ model: string; reason: string }>;
  constructor(attempts: Array<{ model: string; reason: string }>) {
    super('A IA está ocupada no momento. Seus dados estão salvos; tente de novo em 1 minuto.');
    this.name = 'AiUnavailableError';
    this.attempts = attempts;
  }
}

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504, 529]);
/** Erros do nosso lado ou da chave: trocar de modelo não resolve. */
const FATAL_STATUS = new Set([401, 403]);
const NETWORK_CODES = new Set(['ECONNRESET', 'ETIMEDOUT', 'ECONNREFUSED', 'EAI_AGAIN', 'ENOTFOUND', 'EPIPE', 'UND_ERR_SOCKET']);

export class LlmTimeoutError extends Error {
  constructor(ms: number) {
    super(`Tempo esgotado após ${ms} ms`);
    this.name = 'LlmTimeoutError';
  }
}

export class LlmInvalidOutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LlmInvalidOutputError';
  }
}

export function statusOf(err: any): number | undefined {
  const raw = err?.status ?? err?.statusCode ?? err?.code ?? err?.error?.code ?? err?.response?.status;
  const n = typeof raw === 'string' ? Number(raw) : raw;
  return Number.isInteger(n) ? n : undefined;
}

export function isRetryable(err: any): boolean {
  if (err instanceof LlmTimeoutError || err instanceof LlmInvalidOutputError) return true;
  const status = statusOf(err);
  if (status !== undefined) return RETRYABLE_STATUS.has(status);
  if (typeof err?.code === 'string' && NETWORK_CODES.has(err.code)) return true;
  if (typeof err?.cause?.code === 'string' && NETWORK_CODES.has(err.cause.code)) return true;
  const msg = String(err?.message ?? '');
  return err?.name === 'TypeError' && /fetch failed|network/i.test(msg);
}

export function isFatal(err: any): boolean {
  const status = statusOf(err);
  return status !== undefined && FATAL_STATUS.has(status);
}

/** Lê o tempo de espera pedido pelo servidor (cabeçalho retry-after ou "retryDelay":"12s"). */
export function retryAfterMs(err: any): number | undefined {
  const headers = err?.headers ?? err?.response?.headers;
  const header = typeof headers?.get === 'function' ? headers.get('retry-after') : headers?.['retry-after'];
  if (header !== undefined && header !== null) {
    const secs = Number(header);
    if (Number.isFinite(secs)) return Math.max(0, secs * 1000);
    const date = Date.parse(String(header));
    if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  }
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(String(err?.message ?? ''));
  return m ? Number(m[1]) * 1000 : undefined;
}

function reasonOf(err: any): string {
  if (err instanceof LlmTimeoutError) return 'timeout';
  if (err instanceof LlmInvalidOutputError) return 'resposta inválida';
  const status = statusOf(err);
  if (status !== undefined) return `HTTP ${status}`;
  return err?.code ?? err?.name ?? 'erro de rede';
}

/**
 * Executa `call` com timeout, retry e fallback.
 * `call` recebe o modelo e um AbortSignal, e deve devolver o resultado já validado
 * (lance LlmInvalidOutputError se a resposta vier vazia ou não for JSON).
 */
export async function withFallback<T>(
  call: (model: string, signal: AbortSignal) => Promise<T>,
  opts: LlmOptions,
): Promise<{ value: T; model: string }> {
  const attemptsPerModel = opts.attemptsPerModel ?? 3;
  const attemptTimeoutMs = opts.attemptTimeoutMs ?? 25_000;
  const totalBudgetMs = opts.totalBudgetMs ?? 50_000;
  const baseDelayMs = opts.baseDelayMs ?? 500;
  const maxDelayMs = opts.maxDelayMs ?? 8_000;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const now = opts.now ?? Date.now;
  const random = opts.random ?? Math.random;
  const log = opts.log ?? (() => {});

  const started = now();
  const history: Array<{ model: string; reason: string }> = [];
  const remaining = () => totalBudgetMs - (now() - started);

  for (let m = 0; m < opts.models.length; m++) {
    const model = opts.models[m];
    for (let attempt = 1; attempt <= attemptsPerModel; attempt++) {
      const left = remaining();
      if (left < 2_000) {
        history.push({ model, reason: 'orçamento de tempo esgotado' });
        log('ia: orçamento de tempo esgotado', { op: opts.label, model, attempt });
        throw new AiUnavailableError(history);
      }

      const controller = new AbortController();
      const timeoutMs = Math.min(attemptTimeoutMs, left);
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const value = await Promise.race([
          call(model, controller.signal),
          new Promise<never>((_, reject) =>
            controller.signal.addEventListener('abort', () => reject(new LlmTimeoutError(timeoutMs)), { once: true }),
          ),
        ]);
        if (history.length > 0) {
          log('ia: respondeu após falhas', { op: opts.label, model, attempt, falhas: history.length, usouFallback: m > 0 });
        }
        return { value, model };
      } catch (rawErr: any) {
        // Se o nosso timeout disparou, o SDK costuma rejeitar com um AbortError antes de nós:
        // a causa real é o tempo esgotado, e isso é repetível.
        const err = controller.signal.aborted ? new LlmTimeoutError(timeoutMs) : rawErr;
        const reason = reasonOf(err);
        history.push({ model, reason });

        if (isFatal(err)) {
          // Chave inválida ou sem permissão: outro modelo da mesma chave também falharia.
          log('ia: erro fatal, sem retry', { op: opts.label, model, reason });
          throw err;
        }

        const retryable = isRetryable(err);
        log('ia: falha', { op: opts.label, model, attempt, reason, retryable });

        // 400/404 e similares: repetir não ajuda, mas outro modelo pode aceitar o pedido.
        if (!retryable) break;
        if (attempt === attemptsPerModel) break;

        const exp = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
        const jitter = random() * exp;
        const asked = retryAfterMs(err);
        const delay = Math.min(maxDelayMs, Math.max(jitter, asked ?? 0), Math.max(0, remaining() - 2_000));
        await sleep(delay);
      } finally {
        clearTimeout(timer);
      }
    }
  }

  throw new AiUnavailableError(history);
}
