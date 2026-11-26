import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METODOLOGIAS } from './metodologias';
import { LETRAS, QUESTOES, questoesDoModulo, referenciasDaQuestao } from './questoes';

test('cada módulo do catálogo tem exatamente 5 questões', () => {
  for (const id of Object.keys(METODOLOGIAS)) {
    assert.equal(questoesDoModulo(id, { ocultarNaoRevisadas: false }).length, 5, id);
  }
  assert.equal(QUESTOES.length, Object.keys(METODOLOGIAS).length * 5);
});

test('ids únicos, cinco alternativas distintas e itens conforme o tipo', () => {
  const ids = new Set<string>();
  for (const q of QUESTOES) {
    assert.ok(!ids.has(q.id), `id repetido: ${q.id}`);
    ids.add(q.id);
    assert.equal(q.alternativas.length, 5, q.id);
    assert.equal(new Set(q.alternativas).size, 5, q.id);
    assert.ok(LETRAS.includes(q.correta), q.id);
    if (q.tipo === 'afirmativas') assert.equal(q.itens?.length, 3, q.id);
    if (q.tipo === 'assercao') assert.equal(q.itens?.length, 2, q.id);
    if (q.tipo === 'unica') assert.equal(q.itens, undefined, q.id);
    for (const campo of [q.contexto, q.enunciado, q.comentario]) assert.ok(campo.trim().length > 10, q.id);
  }
});

test('toda referência de questão está na bibliografia do próprio módulo', () => {
  for (const q of QUESTOES) {
    const titulos = METODOLOGIAS[q.modulo].referencias.map((r) => r.titulo);
    assert.ok(q.referencias.length >= 1, q.id);
    for (const ref of q.referencias) {
      assert.ok(titulos.some((t) => t.includes(ref)), `${q.id}: "${ref}" fora da bibliografia de ${q.modulo}`);
    }
  }
});

test('o gabarito não se concentra numa só letra entre as questões de alternativa única', () => {
  const unicas = QUESTOES.filter((q) => q.tipo === 'unica');
  for (const l of LETRAS) {
    const n = unicas.filter((q) => q.correta === l).length;
    assert.ok(n <= unicas.length * 0.4, `letra ${l}: ${n} de ${unicas.length}`);
  }
});

test('ocultar não revisadas esconde as questões sem aprovação', () => {
  assert.equal(questoesDoModulo('swot', { ocultarNaoRevisadas: true }).length, QUESTOES.filter((q) => q.modulo === 'swot' && q.revisada).length);
});

test('referências da questão resolvem para obras completas', () => {
  for (const q of QUESTOES) assert.equal(referenciasDaQuestao(q).length, q.referencias.length, q.id);
});
