// Lógica pura da tela do Mentor (sem React, axios nem DOM), para poder ser testada em Node:
// npx tsx scripts/testar-mentor.mts

export type ModoMentor = 'socratico' | 'desafiador';

export interface MensagemMentor {
  papel: 'aluno' | 'mentor';
  texto: string;
  em: string;
}

/** Igual ao LIMITE_MENSAGEM da API (apps/api/src/lib/mentor.ts). */
export const LIMITE_MENSAGEM = 2000;
/** A resposta leva de 5 a 30 s; a função da Vercel morre aos 60 s. */
export const PRAZO_RESPOSTA_MS = 55_000;
export const PRAZO_HISTORICO_MS = 15_000;
/** Igual ao HISTORICO_MAXIMO da API: só as 20 mensagens mais recentes ficam guardadas. */
export const HISTORICO_MAXIMO = 20;
/** Com tantas ou menos mensagens restantes, o contador passa ao tom de aviso. */
export const AVISO_RESTANTES = 5;

export const MODOS: { id: ModoMentor; nome: string; descricao: string }[] = [
  { id: 'socratico', nome: 'Socrático', descricao: 'faz perguntas para você pensar melhor sobre o projeto.' },
  { id: 'desafiador', nome: 'Desafiador', descricao: 'questiona suas premissas como um investidor cético.' },
];

export const SUGESTOES = [
  'Qual é o ponto mais fraco do meu projeto agora?',
  'O que eu deveria validar primeiro com clientes?',
  'Minha proposta de valor está clara?',
];

// ── Prazo da chamada ──────────────────────────────────────────────────────────

export class PrazoEsgotadoError extends Error {
  readonly code = 'MENTOR_PRAZO';
  constructor(ms: number) {
    super(`Sem resposta em ${Math.round(ms / 1000)} s`);
    this.name = 'PrazoEsgotadoError';
  }
}

/**
 * Roda `fn` com prazo. Ao estourar, aborta a requisição e lança PrazoEsgotadoError.
 * `externo` (sair da tela) também aborta, mas aí o erro original passa adiante.
 * Sem repetição automática: retry e troca de modelo já acontecem na API.
 */
export async function comPrazo<T>(fn: (signal: AbortSignal) => Promise<T>, ms: number, externo?: AbortSignal): Promise<T> {
  const ctrl = new AbortController();
  let estourou = false;
  const timer = setTimeout(() => {
    estourou = true;
    ctrl.abort();
  }, ms);
  const repassar = () => ctrl.abort();
  if (externo?.aborted) ctrl.abort();
  else externo?.addEventListener('abort', repassar, { once: true });
  try {
    return await fn(ctrl.signal);
  } catch (err) {
    if (estourou) throw new PrazoEsgotadoError(ms);
    throw err;
  } finally {
    clearTimeout(timer);
    externo?.removeEventListener('abort', repassar);
  }
}

// ── Erros ─────────────────────────────────────────────────────────────────────

export type TipoErro =
  | 'limite-diario'
  | 'limite-minuto'
  | 'ia-ocupada'
  | 'nao-encontrado'
  | 'sem-conexao'
  | 'demorou'
  | 'outro'
  | 'cancelado';

export interface ErroMentor {
  tipo: TipoErro;
  /** O que aconteceu. */
  titulo: string;
  /** Como resolver. */
  texto: string;
  /** Faz sentido oferecer "Tentar de novo". */
  repetir: boolean;
  /** A API pode ter salvo a resposta mesmo assim (prazo, rede, 5xx): conferir o histórico antes de reenviar. */
  incerto: boolean;
}

const TENTE_DE_NOVO = 'Sua mensagem continua aqui; tente de novo.';

/** "Primeira frase. Resto." → título + texto. A API já manda as mensagens em português. */
function dividir(mensagem: string, padrao: { titulo: string; texto: string }) {
  const m = /^(.+?[.!?])\s+(.+)$/s.exec(mensagem.trim());
  if (m) return { titulo: m[1], texto: m[2] };
  return mensagem.trim() ? { titulo: mensagem.trim(), texto: padrao.texto } : padrao;
}

/** Erro da chamada → texto para o aluno. Nunca mostra detalhe técnico. */
export function erroDoMentor(err: any): ErroMentor {
  const status: number | undefined = err?.response?.status;
  const code: string | undefined = err?.response?.data?.error?.code;
  const message: string = typeof err?.response?.data?.error?.message === 'string' ? err.response.data.error.message : '';
  const e = (tipo: TipoErro, t: { titulo: string; texto: string }, repetir: boolean, incerto = false): ErroMentor => ({
    tipo,
    ...t,
    repetir,
    incerto,
  });

  if (err instanceof PrazoEsgotadoError || err?.code === 'MENTOR_PRAZO')
    return e('demorou', { titulo: 'O Mentor não respondeu a tempo.', texto: TENTE_DE_NOVO }, true, true);
  if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError')
    return e('cancelado', { titulo: '', texto: '' }, false);
  if (status === 429 && code === 'MENTOR_LIMITE_DIARIO')
    return e(
      'limite-diario',
      dividir(message, {
        titulo: 'Você usou as mensagens do Mentor de hoje.',
        texto: 'O limite volta amanhã; seu projeto e a conversa continuam salvos.',
      }),
      false,
    );
  if (status === 429)
    return e('limite-minuto', { titulo: 'Muitas mensagens seguidas.', texto: 'Espere 1 minuto. Sua mensagem continua aqui.' }, true);
  if (status === 503 && code === 'AI_UNAVAILABLE')
    return e(
      'ia-ocupada',
      dividir(message, { titulo: 'A IA está ocupada no momento.', texto: 'Sua mensagem continua aqui; tente de novo em 1 minuto.' }),
      true,
    );
  if (status === 404) return e('nao-encontrado', { titulo: 'Não encontramos o projeto.', texto: 'Recarregue a página.' }, false);
  if (status === 400)
    return e('outro', { titulo: 'A mensagem não foi aceita.', texto: `Escreva de 1 a ${LIMITE_MENSAGEM} caracteres e envie de novo.` }, false);
  if (!err?.response) return e('sem-conexao', { titulo: 'Sem conexão.', texto: TENTE_DE_NOVO }, true, true);
  return e('outro', { titulo: 'O Mentor não conseguiu responder.', texto: TENTE_DE_NOVO }, true, (status ?? 0) >= 500);
}

/**
 * Depois de um erro incerto (prazo, rede, 5xx), a API pode ter terminado e salvo a troca.
 * Está salva se a última mensagem do aluno no histórico é o texto enviado e é mais nova
 * que a última mensagem que a tela conhecia (`emConhecido`).
 */
export function respostaJaSalva(historico: MensagemMentor[], enviado: string, emConhecido: string | null): boolean {
  const n = historico.length;
  if (n < 2) return false;
  const aluno = historico[n - 2];
  const mentor = historico[n - 1];
  return aluno.papel === 'aluno' && mentor.papel === 'mentor' && aluno.texto.trim() === enviado.trim() && aluno.em !== emConhecido;
}

// ── Texto do Mentor ───────────────────────────────────────────────────────────

/**
 * Resposta do Mentor → parágrafos de texto puro (quebra em linha em branco).
 * Tira marcas de markdown que a IA às vezes usa; nada vira HTML.
 */
export function paragrafos(texto: string): string[] {
  return texto
    .replace(/\r\n?/g, '\n')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^#{1,6}[ \t]+/gm, '')
    .replace(/^[ \t]*[-*][ \t]+/gm, '• ')
    .split(/\n[ \t]*\n\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Separa a última frase do parágrafo, se ela for uma pergunta. */
export function separarPergunta(paragrafo: string): { antes: string; pergunta: string } | null {
  const t = paragrafo.trimEnd();
  if (!t.endsWith('?')) return null;
  const fimDeFrase = /[.!?…]["”»')]*[ \t]+|\n/g;
  let corte = 0;
  let m: RegExpExecArray | null;
  while ((m = fimDeFrase.exec(t)) !== null) {
    const fim = m.index + m[0].length;
    if (fim < t.length) corte = fim;
  }
  return { antes: t.slice(0, corte), pergunta: t.slice(corte) };
}

export function restantesTexto(n: number): string {
  if (n <= 0) return 'As mensagens de hoje acabaram. O limite volta amanhã.';
  if (n === 1) return 'Resta 1 mensagem hoje';
  return `Restam ${n} mensagens hoje`;
}
