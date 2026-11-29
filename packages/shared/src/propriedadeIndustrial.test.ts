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

test('Marco Legal e Inova Simples não trazem valores de receita nem listas de tipos societários', () => {
  const regimes = GLOSSARIO_PROPRIEDADE_INDUSTRIAL.filter((t) => /marco legal|inova simples/i.test(t.termo));
  assert.equal(regimes.length, 2);
  assert.ok(regimes.every((t) => !/R\$|sociedade (empres[aá]ria|simples)|empresa individual/i.test(t.definicao)));
});
