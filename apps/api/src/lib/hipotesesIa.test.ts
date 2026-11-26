import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promptResumirEvidencias, promptRoteiro, promptSugerirHipoteses } from './hipotesesIa';

test('sugestões não repetem as hipóteses existentes e proíbem inventar dados', () => {
  const p = promptSugerirHipoteses('Vigia do Pomar', '- ideacao.problema: pragas', ['Pragas são percebidas tarde']);
  assert.match(p, /Pragas são percebidas tarde/);
  assert.match(p, /Não invente/);
});

test('roteiro pede perguntas sobre o passado e alerta sobre dados pessoais', () => {
  const p = promptRoteiro('Cooperativas pagariam', '');
  assert.match(p, /passado/);
  assert.match(p, /não registrar nome/);
});

test('resumo de evidências não decide o status', () => {
  const p = promptResumirEvidencias('H', 'C', [{ tipo: 'entrevista', resumo: 'disse que pagaria' }]);
  assert.match(p, /Não diga que a hipótese está validada/);
  assert.match(p, /1\. \[entrevista\] disse que pagaria/);
});
