import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acrescentarHipoteses, type Hipotese } from './hipoteses';

test('problemas da Ideação viram hipóteses sem repetir as existentes', () => {
  const existente = { texto: 'Produtores perdem safra por praga', categoria: 'problema' } as Hipotese;
  const { lista, novas } = acrescentarHipoteses(
    [existente],
    ['produtores perdem safra por praga', 'Técnicos não dão conta de visitar todas as roças', '  ', 'Técnicos não dão conta de visitar todas as roças'],
    'problema',
    'Ideação · problemas',
    '2026-11-24',
  );
  assert.equal(novas, 1);
  assert.equal(lista.length, 2);
  assert.equal(lista[1].status, 'nao_testada');
  assert.equal(lista[1].origem, 'Ideação · problemas');
  assert.deepEqual(lista[1].evidencias, []);
});
