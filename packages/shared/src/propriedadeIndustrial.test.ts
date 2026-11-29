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

test('Inova Simples não lista tipos societários, porque o caput do art. 65-A não os traz', () => {
  const regimes = GLOSSARIO_PROPRIEDADE_INDUSTRIAL.filter((t) => /marco legal|inova simples/i.test(t.termo));
  assert.equal(regimes.length, 2);
  const inova = regimes.find((t) => /inova simples/i.test(t.termo))!;
  assert.ok(!/sociedade (empres[aá]ria|simples)|empresa individual/i.test(inova.definicao));
});
