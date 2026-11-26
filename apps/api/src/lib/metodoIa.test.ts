import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promptEstrategiasFofa, promptRiscos, promptCoerencia, promptSumario } from './metodoIa';

test('estratégias da FOFA: usa os cruzamentos e não mexe nas notas', () => {
  const p = promptEstrategiasFofa('Vigia do Pomar', [
    { quadrante: 'QI', interno: 'Agrônoma na equipe', externo: 'Cooperativas buscam tecnologia', nota: 3 },
    { quadrante: 'QIV', interno: 'Sem capital', externo: 'Concorrente com drone', nota: 2 },
  ]);
  assert.match(p, /Agrônoma na equipe/);
  assert.match(p, /QIV, nota 2 de 3/);
  assert.match(p, /exatamente 2 estratégias/);
  assert.match(p, /Não avalie nem mude as notas/);
});

test('coerência, sumário e riscos proíbem inventar dados', () => {
  for (const p of [promptCoerencia('X', 'Um app para produtores.', 'ideacao.problemas: pragas'), promptSumario('X', ''), promptRiscos('X', '', [])]) {
    assert.match(p, /[Nn]ão invente/);
  }
  assert.match(promptSumario('X', ''), /a completar/);
  assert.match(promptCoerencia('X', 'Um app.', ''), /quase nada preenchido/);
});

test('coerência: compara o briefing com os módulos e não reescreve o texto da pessoa', () => {
  const p = promptCoerencia('Vigia do Pomar', 'Alertas de pragas para produtores de laranja.', 'gerenciais.mercadologica: cooperativas pagam');
  assert.match(p, /Alertas de pragas para produtores de laranja/);
  assert.match(p, /cooperativas pagam/);
  assert.match(p, /Não reescreva o briefing/);
  assert.match(p, /não dê notas/);
});

test('riscos: não repete os existentes e não dá notas GUT', () => {
  const p = promptRiscos('X', 'ctx', ['Falta de capital de giro']);
  assert.match(p, /Falta de capital de giro/);
  assert.match(p, /Não dê notas/);
});
