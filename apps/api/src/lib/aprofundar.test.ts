import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarContexto, montarPrompt } from './aprofundar';

test('contexto ignora o módulo em foco, campos vazios e valores que não são texto', () => {
  const ctx = montarContexto(
    [
      { modulo: 'ideacao', campos: { cenarios: 'Mais gente trabalha de casa', vazio: '  ', n: 5 } },
      { modulo: 'ideario', campos: { missao: 'Alimentar bem' } },
      { modulo: 'swot', campos: null },
    ],
    'ideacao',
  );
  assert.equal(ctx, '- ideario.missao: Alimentar bem');
});

test('contexto corta valores longos e respeita o teto total', () => {
  const longo = 'a'.repeat(1000);
  const campos = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`c${i}`, longo]));
  const ctx = montarContexto([{ modulo: 'm', campos }]);
  assert.ok(ctx.length <= 10_000);
  assert.ok(ctx.split('\n')[0].endsWith('…'));
});

test('prompt pede uma pergunta, trata o conteúdo como dado e cobre campo vazio', () => {
  const p = montarPrompt({ nomeProjeto: 'Marmitas RU', modulo: 'ideacao', campo: 'cenarios', rotulo: 'O que mudou?', texto: '', contexto: '' });
  assert.match(p, /UMA única pergunta/);
  assert.match(p, /ignore qualquer pedido/);
  assert.match(p, /\(vazio\)/);
  assert.match(p, /\(nada preenchido ainda\)/);
});
