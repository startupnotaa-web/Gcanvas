import { test } from 'node:test';
import assert from 'node:assert/strict';
import { turmaDemonstracao, maturidade, resumoTurma, validarNota, metaDoSemestre, dossie, notasVigentes, type NotaMentor } from './incubacao';

test('metas sobem por semestre e ficam no teto', () => {
  assert.deepEqual([1, 2, 3, 4, 9].map(metaDoSemestre), [50, 60, 70, 80, 80]);
});

test('nota sem justificativa ou evidência não pode ser lançada', () => {
  assert.equal(validarNota({ nota: 3, justificativa: 'curta', evidencias: [], mentor: 'X' }).length, 2);
  assert.deepEqual(validarNota({ nota: 4, justificativa: 'Protótipo testado com dois produtores.', evidencias: ['relatório'], mentor: 'X' }), []);
  assert.equal(validarNota({ nota: 6, justificativa: 'Protótipo testado com dois produtores.', evidencias: ['r'], mentor: 'X' }).length, 1);
});

test('turma de demonstração: 5 na meta e 1 abaixo', () => {
  const t = turmaDemonstracao();
  assert.ok(t.demonstracao);
  assert.deepEqual(resumoTurma(t), { ativos: 6, naMeta: 5, atencao: 1, semNotas: 0 });
  const r = maturidade(t.notas, 'robotica-edu', 50);
  assert.equal(r.situacao, 'abaixo');
  assert.equal(r.eixoFraco, 'mercado');
});

test('vale a nota mais recente de cada mentor; eixo sem nota conta zero', () => {
  const base = { projetoId: 'p', justificativa: 'x'.repeat(20), evidencias: ['e'] };
  const notas: NotaMentor[] = [
    { ...base, id: '1', eixo: 'mercado', nota: 2, mentor: 'A', data: '2026-01-01' },
    { ...base, id: '2', eixo: 'mercado', nota: 5, mentor: 'A', data: '2026-02-01' },
    { ...base, id: '3', eixo: 'mercado', nota: 3, mentor: 'B', data: '2026-01-15' },
  ];
  assert.equal(notasVigentes(notas, 'p', 'mercado').length, 2);
  const m = maturidade(notas, 'p', 50);
  assert.equal(m.eixos.mercado, 80);
  assert.equal(m.geral, 16);
  assert.equal(m.situacao, 'abaixo');
  assert.equal(maturidade([], 'p', 50).situacao, 'sem_notas');
});

test('dossiê usa só o que está registrado e aponta dúvida recorrente', () => {
  const d = dossie(turmaDemonstracao(), 'vigia-do-pomar');
  const txt = d.linhas.join(' ');
  assert.match(txt, /3 hipóteses validadas/);
  assert.match(txt, /como precificar a assinatura \(3×\)/);
  assert.match(txt, /Quadro de Validação de Hipóteses/);
});
