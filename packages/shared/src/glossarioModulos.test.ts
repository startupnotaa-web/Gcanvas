import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARIO_MODULOS, GLOSSARIO_COMPLETO, termosDoModulo } from './glossarioModulos';

test('todo termo listado em um módulo existe no glossário completo', () => {
  for (const [modulo, nomes] of Object.entries(GLOSSARIO_MODULOS)) {
    for (const nome of nomes) {
      assert.ok(
        GLOSSARIO_COMPLETO.some((t) => t.termo === nome),
        `termo "${nome}" do módulo ${modulo} não existe no glossário`,
      );
    }
  }
});

test('cada módulo mostra no máximo seis termos e sem repetição', () => {
  for (const [modulo, nomes] of Object.entries(GLOSSARIO_MODULOS)) {
    assert.ok(nomes.length <= 6, `${modulo} tem ${nomes.length} termos`);
    assert.equal(new Set(nomes).size, nomes.length, `${modulo} repete termos`);
  }
});

test('termosDoModulo devolve os termos na ordem do módulo e ignora módulos sem termos', () => {
  const termos = termosDoModulo('pn_empresa').map((t) => t.termo);
  assert.deepEqual(termos, GLOSSARIO_MODULOS.pn_empresa);
  assert.deepEqual(termosDoModulo('modulo_que_nao_existe'), []);
});

test('todo termo do glossário completo tem tema', () => {
  for (const t of GLOSSARIO_COMPLETO) {
    assert.ok(t.tema.trim(), `sem tema: ${t.termo}`);
  }
});
