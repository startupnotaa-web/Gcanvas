import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METODOLOGIAS, bibliografia, formatarReferencia, metodologiaDe, textoReferenciasTrilha } from './metodologias';

const MODULOS = [
  'ideacao', 'ideario', 'swot', 'inovacao', 'gerenciais', 'kpi', 'canvas', 'hipoteses', 'mercado',
  'pn_sumario', 'pn_empresa', 'pn_produtos', 'pn_mercado', 'pn_marketing', 'pn_operacional',
  'pn_pessoas', 'pn_tecnologia', 'pn_socioamb', 'pn_financeiro', 'pn_risco', 'pmf', 'pitch',
];

test('todo módulo tem método, explicação e ao menos duas referências completas', () => {
  for (const id of MODULOS) {
    const m = metodologiaDe(id);
    assert.ok(m, `sem metodologia: ${id}`);
    assert.ok(m.metodo.trim() && m.comoAplica.trim(), id);
    assert.ok(m.referencias.length >= 2, `poucas referências: ${id}`);
    for (const r of m.referencias) {
      assert.ok(r.autores.trim() && r.titulo.trim() && r.uso.trim(), `${id}: ${r.titulo}`);
      if (r.ano) assert.ok(r.ano > 1900 && r.ano <= 2026, `${id}: ano ${r.ano}`);
      if (r.url) assert.match(r.url, /^https:\/\//, `${id}: ${r.titulo}`);
    }
  }
});

test('cada módulo tem de uma a quatro obras na bibliografia básica', () => {
  for (const [id, m] of Object.entries(METODOLOGIAS)) {
    const { basica } = bibliografia(m);
    assert.ok(basica.length >= 1 && basica.length <= 4, `${id}: ${basica.length} básicas`);
  }
});

test('nenhum módulo repete a mesma obra', () => {
  for (const [id, m] of Object.entries(METODOLOGIAS)) {
    const titulos = m.referencias.map((r) => r.titulo);
    assert.equal(new Set(titulos).size, titulos.length, id);
  }
});

test('formata a referência e o texto da trilha', () => {
  assert.equal(
    formatarReferencia({ autores: 'Eric Ries', titulo: 'A startup enxuta', ano: 2011, tipo: 'livro', uso: 'x' }),
    'Eric Ries. A startup enxuta (2011).',
  );
  const texto = textoReferenciasTrilha(METODOLOGIAS.pn_empresa);
  assert.match(texto, /^Método: /);
  assert.match(texto, /Bibliografia básica:/);
  assert.match(texto, /Bibliografia complementar:/);
  assert.match(texto, /- Lei: Brasil\. Lei Complementar nº 182\/2021/);
  assert.match(texto, /Dica: .*contador/);
});
