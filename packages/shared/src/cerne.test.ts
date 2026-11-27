import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPA_CERNE, progressoCerne } from './cerne';
import { EIXOS } from './incubacao';

test('cada eixo do CERNE tem ao menos um módulo ligado', () => {
  for (const { id } of EIXOS) {
    assert.ok(Object.values(MAPA_CERNE).some((eixos) => eixos.includes(id)), `sem módulo para ${id}`);
  }
});

test('progresso é a média dos módulos ligados e módulo sem dado conta como zero', () => {
  const r = progressoCerne({ kpi: 100, pn_financeiro: 50 });
  const capital = r.find((e) => e.eixo === 'capital');
  assert.equal(capital?.pct, 75);
  assert.deepEqual(capital?.modulos.sort(), ['kpi', 'pn_financeiro']);
  assert.equal(r.find((e) => e.eixo === 'tecnologia')?.pct, 0);
});

test('a leitura vem na ordem dos cinco eixos', () => {
  assert.deepEqual(progressoCerne({}).map((e) => e.eixo), ['empreendedor', 'tecnologia', 'mercado', 'gestao', 'capital']);
});
