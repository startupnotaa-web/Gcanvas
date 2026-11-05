import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withFallback, AiUnavailableError, LlmInvalidOutputError, isRetryable, retryAfterMs } from './llm';

const http = (status: number, extra: Record<string, unknown> = {}) => Object.assign(new Error(`HTTP ${status}`), { status, ...extra });

function setup(over: Partial<Parameters<typeof withFallback>[1]> = {}) {
  const sleeps: number[] = [];
  const opts = {
    models: ['principal', 'reserva'],
    label: 'teste',
    sleep: async (ms: number) => void sleeps.push(ms),
    random: () => 1, // sem aleatoriedade: o atraso é o teto da faixa
    ...over,
  };
  return { sleeps, opts };
}

test('sucesso na primeira tentativa não espera nem troca de modelo', async () => {
  const { sleeps, opts } = setup();
  const calls: string[] = [];
  const r = await withFallback(async (m) => (calls.push(m), 'ok'), opts);
  assert.deepEqual(r, { value: 'ok', model: 'principal' });
  assert.deepEqual(calls, ['principal']);
  assert.equal(sleeps.length, 0);
});

test('429 e 503 repetem no mesmo modelo, com espera crescente, e depois funcionam', async () => {
  const { sleeps, opts } = setup();
  const errs = [http(429), http(503)];
  const calls: string[] = [];
  const r = await withFallback(async (m) => {
    calls.push(m);
    const e = errs.shift();
    if (e) throw e;
    return 'ok';
  }, opts);
  assert.equal(r.model, 'principal');
  assert.deepEqual(calls, ['principal', 'principal', 'principal']);
  assert.deepEqual(sleeps, [500, 1000]);
});

test('esgotadas as tentativas do principal, cai para o modelo de reserva', async () => {
  const { opts } = setup();
  const calls: string[] = [];
  const r = await withFallback(async (m) => {
    calls.push(m);
    if (m === 'principal') throw http(503);
    return 'da-reserva';
  }, opts);
  assert.equal(r.model, 'reserva');
  assert.deepEqual(calls, ['principal', 'principal', 'principal', 'reserva']);
});

test('400 não é repetido, mas o modelo de reserva ainda é tentado', async () => {
  const { sleeps, opts } = setup();
  const calls: string[] = [];
  const r = await withFallback(async (m) => {
    calls.push(m);
    if (m === 'principal') throw http(400);
    return 'ok';
  }, opts);
  assert.deepEqual(calls, ['principal', 'reserva']);
  assert.equal(r.model, 'reserva');
  assert.equal(sleeps.length, 0);
});

test('401 e 403 param na hora, sem retry nem fallback', async () => {
  for (const status of [401, 403]) {
    const { opts } = setup();
    const calls: string[] = [];
    await assert.rejects(
      withFallback(async (m) => (calls.push(m), Promise.reject(http(status))), opts),
      (e: any) => e.status === status,
    );
    assert.equal(calls.length, 1);
  }
});

test('tudo falhando devolve AiUnavailableError (503) com o histórico', async () => {
  const { opts } = setup();
  await assert.rejects(
    withFallback(async () => Promise.reject(http(500)), opts),
    (e: any) => {
      assert.ok(e instanceof AiUnavailableError);
      assert.equal(e.statusCode, 503);
      assert.equal(e.code, 'AI_UNAVAILABLE');
      assert.equal(e.attempts.length, 6);
      return true;
    },
  );
});

test('timeout por tentativa conta como falha repetível', async () => {
  const { opts } = setup({ attemptTimeoutMs: 20, attemptsPerModel: 2, models: ['principal'] });
  let calls = 0;
  await assert.rejects(
    withFallback((_m, signal) => {
      calls++;
      return new Promise((_res, rej) => signal.addEventListener('abort', () => rej(new Error('abortado'))));
    }, opts),
    AiUnavailableError,
  );
  assert.equal(calls, 2);
});

test('retry-after do servidor é respeitado (limitado ao teto)', async () => {
  const { sleeps, opts } = setup({ maxDelayMs: 8000 });
  let n = 0;
  await withFallback(async () => {
    if (n++ === 0) throw http(429, { headers: { 'retry-after': '3' } });
    return 'ok';
  }, opts);
  assert.deepEqual(sleeps, [3000]);
});

test('resposta vazia ou JSON inválido é repetida', async () => {
  const { opts } = setup();
  let n = 0;
  const r = await withFallback(async () => {
    if (n++ === 0) throw new LlmInvalidOutputError('Resposta vazia');
    return 'ok';
  }, opts);
  assert.equal(r.value, 'ok');
  assert.equal(n, 2);
});

test('orçamento total de tempo interrompe antes de estourar o limite da função', async () => {
  let t = 0;
  const { opts } = setup({ now: () => t, totalBudgetMs: 10_000, models: ['principal', 'reserva'] });
  const calls: string[] = [];
  await assert.rejects(
    withFallback(async (m) => {
      calls.push(m);
      t += 9_000; // cada tentativa "gasta" 9 s
      throw http(503);
    }, opts),
    AiUnavailableError,
  );
  assert.equal(calls.length, 1);
});

test('classificação de erros', () => {
  for (const s of [408, 429, 500, 502, 503, 504, 529]) assert.equal(isRetryable(http(s)), true, String(s));
  for (const s of [400, 401, 403, 404]) assert.equal(isRetryable(http(s)), false, String(s));
  assert.equal(isRetryable(Object.assign(new Error('x'), { code: 'ECONNRESET' })), true);
  assert.equal(isRetryable(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ETIMEDOUT' } })), true);
  assert.equal(isRetryable(new Error('bug nosso')), false);
  assert.equal(retryAfterMs(new Error('{"retryDelay":"12s"}')), 12000);
});
