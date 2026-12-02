import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DATA_ROOM, PACTO_TEMAS, resumoDataRoom, resumoPacto } from './captacao';

test('ids do data room são únicos', () => {
  const ids = DATA_ROOM.flatMap((c) => c.itens.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('sem marcação, todos os itens contam como pendentes', () => {
  const r = resumoDataRoom({});
  assert.equal(r.pendentes, r.total);
  assert.equal(r.percentualProntos, 0);
});

test('itens "não se aplica" saem do denominador', () => {
  const todos = DATA_ROOM.flatMap((c) => c.itens);
  const status: Record<string, string> = {};
  status[todos[0].id] = 'nao_aplica';
  status[todos[1].id] = 'pronto';
  const r = resumoDataRoom(status);
  assert.equal(r.naoAplica, 1);
  assert.equal(r.aplicaveis, r.total - 1);
  assert.equal(r.percentualProntos, (1 / (r.total - 1)) * 100);
});

test('percentual é null quando nada se aplica', () => {
  const status: Record<string, string> = {};
  for (const c of DATA_ROOM) for (const i of c.itens) status[i.id] = 'nao_aplica';
  assert.equal(resumoDataRoom(status).percentualProntos, null);
});

test('pacto conta só temas marcados como discutidos', () => {
  assert.equal(resumoPacto({}).discutidos, 0);
  assert.equal(resumoPacto({ [PACTO_TEMAS[0].id]: true, [PACTO_TEMAS[1].id]: false }).discutidos, 1);
});
