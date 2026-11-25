import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenConvite, tokenValido } from './convite';

test('token do convite: confere só com o mesmo id e o mesmo segredo', () => {
  const t = tokenConvite('m1', 'segredo');
  assert.ok(tokenValido('m1', t, 'segredo'));
  assert.equal(tokenValido('m2', t, 'segredo'), false);
  assert.equal(tokenValido('m1', t, 'outro'), false);
  assert.equal(tokenValido('m1', '', 'segredo'), false);
  assert.equal(tokenValido('m1', undefined, 'segredo'), false);
  assert.equal(tokenValido('m1', t.slice(1), 'segredo'), false);
});
