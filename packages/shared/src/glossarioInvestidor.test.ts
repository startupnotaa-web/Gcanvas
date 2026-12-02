import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARIO_INVESTIDOR } from './glossarioInvestidor';

test('todo termo do glossário tem nome e definição, e nenhum se repete', () => {
  const nomes = new Set<string>();
  for (const t of GLOSSARIO_INVESTIDOR) {
    assert.ok(t.termo.trim() && t.definicao.trim(), `termo incompleto: ${t.termo}`);
    assert.equal(nomes.has(t.termo), false, `repetido: ${t.termo}`);
    nomes.add(t.termo);
  }
});

test('termos com fonte apontam para uma referência identificada', () => {
  const com = GLOSSARIO_INVESTIDOR.filter((t) => t.fonte);
  assert.ok(com.length >= 6);
  assert.ok(com.every((t) => t.fonte!.trim().length > 10));
});
