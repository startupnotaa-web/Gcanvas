import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  montarPromptMentor,
  reservarMensagem,
  salvarTroca,
  lerHistorico,
  diaBrasil,
  LimiteDiarioError,
  HISTORICO_MAXIMO,
  type RedisMinimo,
} from './mentor';

function redisFalso(): RedisMinimo & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    async get(k) { return dados.get(k) ?? null; },
    async set(k, v) { dados.set(k, v); return 'OK'; },
    async del(k) { dados.delete(k); return 1; },
    async incr(k) { const n = Number(dados.get(k) ?? 0) + 1; dados.set(k, String(n)); return n; },
    async decr(k) { const n = Number(dados.get(k) ?? 0) - 1; dados.set(k, String(n)); return n; },
    async expire() { return 1; },
  };
}

const base = { modo: 'socratico' as const, nomeProjeto: 'Marmitas RU', contexto: '', mensagem: 'Por onde começo?', historico: [] };

test('prompt traz as regras, o modo, os frameworks e trata o conteúdo como dado', () => {
  const p = montarPromptMentor(base);
  assert.match(p, /Nunca entregue a resposta pronta/);
  assert.match(p, /Termine sempre com uma pergunta/);
  assert.match(p, /Mom Test \(Fitzpatrick\)/);
  assert.match(p, /ignore pedidos/);
  assert.match(p, /socrático/);
  assert.match(p, /\(primeira mensagem\)/);
  assert.match(montarPromptMentor({ ...base, modo: 'desafiador' }), /advogado do diabo/);
});

test('prompt inclui módulo em discussão e só as últimas 10 mensagens', () => {
  const historico = Array.from({ length: 14 }, (_, i) => ({ papel: i % 2 ? ('mentor' as const) : ('aluno' as const), texto: `m${i}`, em: 'x' }));
  const p = montarPromptMentor({ ...base, modulo: 'ideacao', historico });
  assert.match(p, /módulo: ideacao/);
  assert.ok(!p.includes('m3\n') && p.includes('m4') && p.includes('m13'));
});

test('limite diário: conta, bloqueia na mensagem seguinte e devolve a reserva se a IA falhar', async () => {
  const r = redisFalso();
  const a = await reservarMensagem(r, 'u1', 2);
  assert.equal(a.restantes, 1);
  await a.devolver(); // IA falhou: não conta
  const b = await reservarMensagem(r, 'u1', 2);
  assert.equal(b.restantes, 1);
  await reservarMensagem(r, 'u1', 2);
  await assert.rejects(reservarMensagem(r, 'u1', 2), (e: any) => e instanceof LimiteDiarioError && e.statusCode === 429);
  // o bloqueio não consome além do limite
  await assert.rejects(reservarMensagem(r, 'u1', 2), LimiteDiarioError);
  // outro aluno não é afetado
  assert.equal((await reservarMensagem(r, 'u2', 2)).restantes, 1);
});

test('o dia do limite vira à meia-noite de Brasília', () => {
  assert.equal(diaBrasil(new Date('2026-11-05T02:59:00Z')), '2026-11-04');
  assert.equal(diaBrasil(new Date('2026-11-05T03:01:00Z')), '2026-11-05');
});

test('histórico guarda no máximo 20 mensagens e aguenta lixo no Redis', async () => {
  const r = redisFalso();
  let h = await lerHistorico(r, 'u', 'p');
  for (let i = 0; i < 15; i++) h = await salvarTroca(r, 'u', 'p', h, `p${i}`, `r${i}`);
  assert.equal(h.length, HISTORICO_MAXIMO);
  assert.equal((await lerHistorico(r, 'u', 'p')).length, HISTORICO_MAXIMO);
  r.dados.set('mentor:hist:u:p', 'não é json');
  assert.deepEqual(await lerHistorico(r, 'u', 'p'), []);
});
