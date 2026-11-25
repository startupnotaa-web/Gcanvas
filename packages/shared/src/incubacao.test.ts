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
  const d = dossie(turmaDemonstracao(), 'safra-atenta');
  const txt = d.linhas.join(' ');
  assert.match(txt, /3 hipóteses validadas/);
  assert.match(txt, /como precificar a assinatura \(3×\)/);
  assert.match(txt, /Quadro de Validação de Hipóteses/);
});

import { projetoDaTurma, turmaReal, lerNotasMentor, type DadosProjetoReal } from './incubacao';

const dadosReais = (): DadosProjetoReal => ({
  id: 'p1', nome: 'Projeto Real', setor: 'AgriTech', dono: 'Ana', atualizadoEm: '2026-11-01T10:00:00Z',
  modulos: {
    ideacao: { campos: { problemas: 'Praga descoberta tarde\nTécnico não visita' }, pct: 80, atualizadoEm: '2026-11-02T10:00:00Z' },
    hipoteses: { campos: { lista: [
      { id: 'h1', texto: 'a', categoria: 'problema', status: 'validada', experimento: '', criterio: '', meta: 0, criadaEm: '2026-10-01', evidencias: [{ id: 'e', tipo: 'entrevista', data: '2026-10-02', resumo: 'x', apoia: true }] },
      { id: 'h2', texto: 'b', categoria: 'cliente', status: 'em_teste', experimento: '', criterio: '', meta: 0, criadaEm: '2026-10-01', evidencias: [] },
      { id: 'h3', texto: 'c', categoria: 'outra', status: 'validada', pendente: true, experimento: '', criterio: '', meta: 0, criadaEm: '2026-10-01', evidencias: [] },
    ] }, pct: 50, atualizadoEm: '2026-11-03T10:00:00Z' },
    incubacao: { campos: { notas: [
      { id: 'n1', eixo: 'mercado', nota: 3, justificativa: 'x'.repeat(20), evidencias: ['1 entrevista'], mentor: 'Bia', data: '2026-11-20' },
      { id: 'lixo', eixo: 'outro', nota: 9 },
    ] }, pct: 0, atualizadoEm: '2026-11-20T10:00:00Z' },
  },
});

test('turma real: monta o projeto só com dados registrados', () => {
  const { projeto, notas } = projetoDaTurma(dadosReais(), new Date('2026-11-25T10:00:00Z'));
  assert.deepEqual(projeto.hipoteses, { validadas: 1, descartadas: 0, emTeste: 1 }); // sugestão pendente da IA não conta
  assert.equal(projeto.entrevistas, 1);
  assert.equal(projeto.diasSemAtualizar, 22); // a nota do mentor não conta como atividade do projeto
  assert.equal(projeto.ultimaMentoria, '2026-11-20');
  assert.equal(projeto.estagio, 'Validação');
  assert.deepEqual(projeto.duvidasMentorIa, []);
  assert.equal(projeto.entregaveis.find((e) => e.nome === 'Ideação preenchida')?.feito, true);
  assert.equal(notas.length, 1);
  assert.equal(projeto.resumo, 'Praga descoberta tarde');
});

test('turma real: dossiê avisa projeto parado e sem mentoria', () => {
  const d = dadosReais();
  delete (d.modulos as any).incubacao;
  const t = turmaReal([d], new Date('2026-11-25T10:00:00Z'));
  const txt = dossie(t, 'p1').linhas.join(' ');
  assert.match(txt, /Nenhuma nota de mentor/);
  assert.match(txt, /há 22 dias/);
  assert.equal(t.demonstracao, false);
});

test('notas com formato errado são ignoradas', () => {
  assert.deepEqual(lerNotasMentor(null, 'p'), []);
  assert.deepEqual(lerNotasMentor({ notas: 'x' }, 'p'), []);
});
