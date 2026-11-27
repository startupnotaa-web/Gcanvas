import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usoDosRecursos, diluicaoEquity, participacaoSafeTeto, queimaMensal, recorrencia, churnMensal, cenarios } from './investidor';

test('uso dos recursos confere se fecha com o valor captado', () => {
  const r = usoDosRecursos(100000, [{ nome: 'Equipe', valor: 60000 }, { nome: 'Marketing', valor: 40000 }]);
  assert.equal(r.fecha, true);
  assert.equal(r.itens[0].percentual, 60);
  const falta = usoDosRecursos(100000, [{ nome: 'Equipe', valor: 60000 }]);
  assert.equal(falta.fecha, false);
  assert.equal(falta.diferenca, 40000);
});

test('diluição: pós-money = pré + aporte, e as participações somam 100%', () => {
  const d = diluicaoEquity(900000, 100000);
  assert.equal(d.posMoney, 1000000);
  assert.ok(Math.abs((d.participacaoInvestidor ?? 0) - 10) < 1e-9);
  assert.ok(Math.abs((d.participacaoInvestidor ?? 0) + (d.participacaoSocios ?? 0) - 100) < 1e-9);
  assert.equal(diluicaoEquity(0, 100).posMoney, null);
});

test('SAFE com teto: aporte dividido pelo teto, simplificado', () => {
  assert.equal(participacaoSafeTeto(50000, 1000000), 5);
  assert.equal(participacaoSafeTeto(50000, 0), null);
});

test('queima só existe quando as saídas superam as entradas', () => {
  assert.equal(queimaMensal(10000, 4000), 6000);
  assert.equal(queimaMensal(3000, 4000), null);
});

test('MRR e ARR, churn e retenção', () => {
  assert.deepEqual(recorrencia([1000, 500]), { mrr: 1500, arr: 18000 });
  assert.deepEqual(recorrencia([]), { mrr: null, arr: null });
  const c = churnMensal(200, 10);
  assert.equal(c.churnPct, 5);
  assert.equal(c.retencaoPct, 95);
  assert.equal(churnMensal(0, 0).churnPct, null);
});

test('cenários aplicam só os fatores informados', () => {
  const r = cenarios([100, 200], [{ nome: 'Pessimista', fator: 0.5 }, { nome: 'Base', fator: 1 }]);
  assert.deepEqual(r[0].valores, [50, 100]);
  assert.deepEqual(r[1].valores, [100, 200]);
});
