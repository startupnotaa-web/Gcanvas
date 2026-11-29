import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARIO_PROPRIEDADE_INDUSTRIAL } from './propriedadeIndustrial';

test('todo termo tem nome, definição e fonte, e nenhum se repete', () => {
  const nomes = new Set<string>();
  for (const t of GLOSSARIO_PROPRIEDADE_INDUSTRIAL) {
    assert.ok(t.termo.trim() && t.definicao.trim(), `termo incompleto: ${t.termo}`);
    assert.ok(t.fonte && t.fonte.trim().length > 10, `sem fonte: ${t.termo}`);
    assert.equal(nomes.has(t.termo), false, `repetido: ${t.termo}`);
    nomes.add(t.termo);
  }
});

test('não inclui termos do Marco Legal ou do Inova Simples, que ainda aguardam validação', () => {
  const termos = GLOSSARIO_PROPRIEDADE_INDUSTRIAL.map((t) => t.termo.toLowerCase());
  assert.ok(!termos.some((t) => t.includes('marco legal') || t.includes('inova simples')));
});
