import { test } from 'node:test';
import assert from 'node:assert/strict';
import { itensDoCampo, cruzarFofa, chaveCruzamento, limparNotas, MAX_ITENS_FOFA } from './fofa';

test('cada linha vira um item, sem marcadores nem repetidos', () => {
  assert.deepEqual(itensDoCampo('- Equipe técnica\n• Equipe técnica\n2) Custo baixo; Parceria com cooperativa\n\n'), ['Equipe técnica', 'Custo baixo', 'Parceria com cooperativa']);
  assert.deepEqual(itensDoCampo(undefined), []);
});

test('quadrantes, capacidades e posicionamento seguem o método', () => {
  const campos = { forcas: 'F1\nF2', fraquezas: 'W1', oportunidades: 'O1', ameacas: 'A1' };
  const notas = {
    [chaveCruzamento('F1', 'O1')]: 3,
    [chaveCruzamento('F2', 'O1')]: 2,
    [chaveCruzamento('F1', 'A1')]: 1,
    [chaveCruzamento('W1', 'O1')]: 1,
    [chaveCruzamento('W1', 'A1')]: 3,
  };
  const r = cruzarFofa(campos, notas);
  assert.deepEqual(r.quadrantes.map((q) => q.pontos), [5, 1, 1, 3]);
  assert.equal(r.total, 10);
  assert.equal(r.capacidadeOfensiva, 4);
  assert.equal(r.capacidadeDefensiva, -2);
  assert.equal(r.posicionamento, 2);
  assert.equal(r.quadrantes[0].participacao, 0.5);
  assert.deepEqual(r.quadrantes[0].destaque, { interno: 'F1', externo: 'O1', nota: 3 });
  assert.equal(r.pares, 6);
  assert.equal(r.avaliados, 5);
  assert.match(r.leitura, /QI/);
});

test('notas fora da escala são limitadas e itens passam do máximo são contados', () => {
  const muitas = Array.from({ length: 7 }, (_, i) => `F${i}`).join('\n');
  const r = cruzarFofa({ forcas: muitas, oportunidades: 'O' }, { [chaveCruzamento('F0', 'O')]: 9 });
  assert.equal(r.itens.forcas.length, MAX_ITENS_FOFA);
  assert.equal(r.itens.excedentes, 2);
  assert.equal(r.quadrantes[0].pontos, 3);
});

test('sem notas, sem posicionamento', () => {
  const r = cruzarFofa({ forcas: 'F', oportunidades: 'O' }, {});
  assert.equal(r.total, 0);
  assert.match(r.leitura, /Dê notas/);
});

test('notas de itens apagados são descartadas', () => {
  const notas = { [chaveCruzamento('F', 'O')]: 2, [chaveCruzamento('Velho', 'O')]: 3 };
  assert.deepEqual(limparNotas({ forcas: 'F', oportunidades: 'O' }, notas), { [chaveCruzamento('F', 'O')]: 2 });
});
