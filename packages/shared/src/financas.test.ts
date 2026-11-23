import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  modeloVazio, projetar, anualizar, saude, calcularFinancas, volumeNoMes, unitEconomics, valuation, rodada,
  modeloDeLegado, tirMensal, capTable, type ModeloFinanceiro,
} from './financas';

const perto = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

function exemplo(): ModeloFinanceiro {
  const m = modeloVazio();
  m.capitalInicial = 50_000;
  m.impostoSobreReceita = 6;
  m.despesasVariaveis = 4;
  m.prazoRecebimentoDias = 30;
  m.prazoPagamentoDias = 30;
  m.produtos.push({
    id: 'p1', nome: 'Assinatura', preco: 200, custoUnitario: 40, volumeInicial: 20,
    crescimentoMensalAno1: 10, crescimentoAnualDepois: 50, inicioMes: 2, recorrente: true,
  });
  m.custosFixos.push({ id: 'c1', nome: 'Aluguel', valorMensal: 2_000, inicioMes: 1, reajusteAnual: 5 });
  m.equipe.push({ id: 'e1', cargo: 'Dev', salario: 4_000, encargos: 70, inicioMes: 1, quantidade: 1 });
  m.investimentos.push({ id: 'i1', item: 'Computadores', valor: 12_000, mes: 1, vidaUtilMeses: 36 });
  m.captacoes.push({ id: 'd1', tipo: 'divida', descricao: 'Empréstimo', valor: 30_000, mes: 3, jurosMensal: 1.5, prazoMeses: 24, carenciaMeses: 6 });
  m.captacoes.push({ id: 'q1', tipo: 'equity', descricao: 'Anjo', valor: 100_000, mes: 8, jurosMensal: 0, prazoMeses: 0, carenciaMeses: 0 });
  m.unit = { cac: 300, churnMensal: 5, ticketMensal: 0, expansaoMensal: 0, contracaoMensal: 0 };
  return m;
}

test('o balanço fecha em todos os meses (ativo = passivo + PL)', () => {
  const meses = projetar(exemplo());
  for (const m of meses) {
    const ativo = m.caixa + m.contasReceber + m.imobilizado;
    const passivoPL = m.contasPagar + m.dividas + m.capitalSocial + m.lucrosAcumulados;
    perto(ativo, passivoPL, 0.001);
  }
});

test('o balanço fecha também nos cenários pessimista e otimista', () => {
  for (const c of ['pessimista', 'otimista'] as const) {
    for (const m of projetar(exemplo(), c)) {
      perto(m.caixa + m.contasReceber + m.imobilizado, m.contasPagar + m.dividas + m.capitalSocial + m.lucrosAcumulados, 0.001);
    }
  }
});

test('o volume cresce pela taxa mensal no 1º ano e pela anual depois', () => {
  const p = exemplo().produtos[0];
  assert.equal(volumeNoMes(p, 1), 0); // ainda não começou
  perto(volumeNoMes(p, 2), 20);
  perto(volumeNoMes(p, 3), 22);
  perto(volumeNoMes(p, 12), 20 * Math.pow(1.1, 10));
  // 12 meses depois do mês 12, cresce exatamente 50%.
  perto(volumeNoMes(p, 24), 20 * Math.pow(1.1, 10) * 1.5, 0.0001);
});

test('a DRE do mês segue as premissas', () => {
  const [, m2] = projetar(exemplo());
  perto(m2.receitaBruta, 4_000);
  perto(m2.impostos, 240);
  perto(m2.custoVariavel, 800);
  perto(m2.despesasVariaveis, 160);
  perto(m2.pessoal, 6_800);
  perto(m2.custosFixos, 2_000);
  perto(m2.ebitda, 4_000 - 240 - 800 - 160 - 6_800 - 2_000);
  perto(m2.depreciacao, 12_000 / 36);
});

test('o prazo de recebimento atrasa a entrada de caixa em um mês', () => {
  const meses = projetar(exemplo());
  assert.equal(meses[1].recebimentos, 0); // mês 2: vendeu, ainda não recebeu
  perto(meses[2].recebimentos, meses[1].receitaBruta); // mês 3 recebe o mês 2
  perto(meses[1].contasReceber, meses[1].receitaBruta);
});

test('a dívida respeita a carência e é amortizada por inteiro (SAC)', () => {
  const meses = projetar(exemplo());
  const totalAmort = meses.reduce((s, m) => s + m.amortizacoes, 0);
  perto(totalAmort, 30_000);
  // recebida no mês 3, carência de 6 meses: primeira amortização no mês 10
  assert.equal(meses[8].amortizacoes, 0);
  perto(meses[9].amortizacoes, 30_000 / 24);
  perto(meses[3].juros, 30_000 * 0.015);
  assert.equal(meses[meses.length - 1].dividas < 1e-6, true);
});

test('o reajuste dos custos fixos acontece a cada 12 meses', () => {
  const meses = projetar(exemplo());
  perto(meses[11].custosFixos, 2_000);
  perto(meses[12].custosFixos, 2_100);
});

test('burn rate, runway e ponto de equilíbrio', () => {
  const modelo = exemplo();
  const meses = projetar(modelo);
  const s = saude(modelo, meses);
  // mês 1: sem venda, paga pessoal + fixos + capex; meses 2 e 3 ainda sem receber (prazo 30 dias)
  assert.ok(s.burnRate > 0);
  perto(s.runwaySimples!, 50_000 / s.burnRate);
  // receita de equilíbrio: fixos / margem de contribuição %
  const mcPct = 1 - 0.06 - 0.04 - 40 / 200;
  perto(s.receitaEquilibrio!, (6_800 + 2_000) / mcPct);
  assert.ok(s.necessidadeCapital > 0);
});

test('unit economics: LTV, LTV/CAC e payback do CAC', () => {
  const u = unitEconomics(exemplo());
  assert.equal(u.ticketMensal, 200);
  const contrib = 200 * (1 - 0.06 - 0.04) - 40;
  perto(u.ltv!, contrib / 0.05);
  perto(u.ltvSobreCac!, contrib / 0.05 / 300);
  perto(u.paybackCacMeses!, 300 / contrib);
  perto(u.vidaMediaMeses!, 20);
});

test('valuation: DCF só com taxa maior que o crescimento; múltiplo usa a receita do ano escolhido', () => {
  const modelo = exemplo();
  const anos = anualizar(projetar(modelo));
  modelo.valuation.taxaDesconto = 2;
  modelo.valuation.crescimentoPerpetuo = 3;
  const v1 = valuation(modelo, anos);
  assert.equal(v1.dcf, null);
  assert.ok(v1.dcfMotivo);
  modelo.valuation.taxaDesconto = 40;
  modelo.valuation.anoMultiplo = 3;
  const v2 = valuation(modelo, anos);
  perto(v2.multiploMin!, anos[2].receitaBruta * modelo.valuation.multiploMin);
  perto(v2.multiploMax!, anos[2].receitaBruta * modelo.valuation.multiploMax);
});

test('rodada: participação do investidor = captado / pós-money', () => {
  const m = modeloVazio();
  m.rodada = { valorCaptado: 500_000, valuationPreMoney: 2_000_000 };
  const r = rodada(m);
  perto(r.posMoney!, 2_500_000);
  perto(r.participacaoInvestidor!, 0.2, 1e-9);
});

test('modelo vazio não quebra e não inventa números', () => {
  const r = calcularFinancas({});
  assert.equal(r.cenarios.base.anos.length, 5);
  assert.equal(r.resumo.receitaMediaMensalAno1, 0);
  assert.equal(r.valuation.faixaMin, null);
  assert.ok(r.alertas.some((a) => a.texto.includes('Cadastre')));
});

test('modelo do plano antigo reproduz receita e custos médios', () => {
  const r = calcularFinancas(modeloDeLegado(10_000, 7_000, 20_000));
  perto(r.resumo.receitaMediaMensalAno1, 10_000);
  // custo médio inclui os 6% de impostos padrão sobre a receita
  perto(r.resumo.custoMedioMensalAno1, 7_000 + 600);
});

test('alerta quando o custo unitário é maior que o preço', () => {
  const m = exemplo();
  m.produtos[0].custoUnitario = 250;
  const r = calcularFinancas(m);
  assert.ok(r.alertas.some((a) => a.nivel === 'critico' && a.texto.includes('prejuízo')));
});

import { hipoteseMaisArriscada, lerHipoteses, pctHipoteses, resumirHipoteses } from './hipoteses';

test('hipóteses: resumo ignora sugestões pendentes e conta pivôs', () => {
  const lista = lerHipoteses({ lista: [
    { id: 'a', texto: 'A', categoria: 'receita', status: 'validada', evidencias: [{ id: 'e' }], criadaEm: '2026-01-01' },
    { id: 'b', texto: 'B', categoria: 'canais', status: 'invalidada', aprendizado: 'mudou para cooperativa', evidencias: [{ id: 'e' }], criadaEm: '2026-01-02' },
    { id: 'c', texto: 'C', categoria: 'solucao', status: 'nao_testada', evidencias: [], criadaEm: '2026-01-03' },
    { id: 'd', texto: 'D', categoria: 'problema', status: 'nao_testada', evidencias: [], pendente: true, criadaEm: '2026-01-04' },
  ] });
  const r = resumirHipoteses(lista);
  assert.equal(r.total, 3);
  assert.equal(r.pendentes, 1);
  assert.equal(r.pivos, 1);
  assert.equal(r.validadasPorCategoria.receita, 1);
  assert.equal(pctHipoteses(lista), 67);
  assert.equal(hipoteseMaisArriscada(lista)?.id, 'c');
});

import { avaliarEstagio } from './estagio';

test('estágio: avança só com critérios de saída cumpridos', () => {
  const vazio = avaliarEstagio({});
  assert.equal(vazio.atual, 'Ideacao');
  const ev = (tipo = 'entrevista') => ({ id: Math.random().toString(), tipo, data: '2026-11-01', resumo: 'x', apoia: true });
  const h = (categoria: string, status: string, tipo?: string) => ({ id: categoria + status, texto: 't', categoria, status, evidencias: [ev(tipo)], criadaEm: '2026-11-01' });
  const validacao = avaliarEstagio({ hipoteses: { lista: [h('problema', 'validada'), h('cliente', 'em_teste')] } });
  assert.equal(validacao.atual, 'Validacao');
  assert.deepEqual(validacao.criterios.filter((c) => !c.ok).map((c) => c.id), ['cliente', 'solucao', 'vendas']);
  const tracao = avaliarEstagio({ hipoteses: { lista: [h('problema', 'validada'), h('cliente', 'validada'), h('solucao', 'validada'), h('receita', 'em_teste', 'venda')] } });
  assert.equal(tracao.atual, 'Tracao');
  const crescimento = avaliarEstagio({
    hipoteses: { lista: [h('problema', 'validada'), h('cliente', 'validada'), h('solucao', 'validada'), h('receita', 'validada')] },
    estagio: { declarados: { repetivel: true, crescimento10: true } },
    pmf: { seanEllis: { muito: 20, pouco: 15, nada: 10 } },
  });
  assert.equal(crescimento.atual, 'Crescimento');
  assert.equal(crescimento.criterios.find((c) => c.id === 'pmf')?.ok, true);
});

test('MRR, ARR, crescimento e Regra dos 40 saem da projeção', () => {
  const r = calcularFinancas(exemplo()).cenarios.base;
  const [a1, a2] = r.anos;
  const dez = r.meses[11];
  perto(a1.indicadores.mrr, dez.receitaRecorrente);
  perto(a1.indicadores.arr, dez.receitaRecorrente * 12);
  perto(dez.receitaRecorrente, dez.receitaBruta); // só há produto recorrente
  assert.equal(a1.indicadores.crescimentoReceita, null);
  perto(a2.indicadores.crescimentoReceita!, a2.receitaBruta / a1.receitaBruta - 1, 1e-9);
  perto(a1.indicadores.crescimentoMensalMedio!, 0.1, 1e-9); // 10% ao mês do mês 2 ao 12
  perto(a2.indicadores.regra40!, a2.indicadores.crescimentoReceita! + a2.indicadores.margemEbitda!, 1e-9);
});

test('liquidez, capital de giro e cobertura de juros', () => {
  const [a1] = calcularFinancas(exemplo()).cenarios.base.anos;
  const i = a1.indicadores;
  assert.equal(i.liquidezSeca, i.liquidezCorrente);
  assert.ok(i.liquidezImediata! <= i.liquidezCorrente!);
  assert.ok(i.coberturaJuros !== null); // há empréstimo com juros
  perto(i.roa!, a1.lucroLiquido / a1.ativoTotal, 1e-9);
});

test('burn bruto é maior ou igual ao burn líquido', () => {
  const s = calcularFinancas(exemplo()).cenarios.base.saude;
  assert.ok(s.burnBruto >= s.burnRate);
  assert.equal(s.cicloCaixaDias, 0);
});

test('NRR e GRR com churn, contração e expansão', () => {
  const m = exemplo();
  m.unit = { cac: 300, churnMensal: 2, ticketMensal: 0, expansaoMensal: 3, contracaoMensal: 0 };
  const u = calcularFinancas(m).unit;
  perto(u.nrr!, Math.pow(1.01, 12), 1e-9);
  perto(u.grr!, Math.pow(0.98, 12), 1e-9);
});

test('TIR acha a taxa que zera o VPL', () => {
  // -100 hoje, +110 no mês seguinte: 10% ao mês.
  perto(tirMensal([-100, 110])!, 0.1, 1e-6);
  assert.equal(tirMensal([10, 20]), null);
  const ret = calcularFinancas(exemplo()).retorno;
  perto(ret.capitalInvestido, 150_000);
});

test('cap table dilui os sócios rodada a rodada', () => {
  const m = exemplo();
  m.captacoes = [
    { id: 'a', tipo: 'equity', descricao: 'Anjo', valor: 100_000, mes: 3, jurosMensal: 0, prazoMeses: 0, carenciaMeses: 0, valuationPreMoney: 900_000 },
    { id: 'b', tipo: 'equity', descricao: 'Seed', valor: 1_000_000, mes: 20, jurosMensal: 0, prazoMeses: 0, carenciaMeses: 0, valuationPreMoney: 4_000_000 },
    { id: 'c', tipo: 'equity', descricao: 'Sem preço', valor: 10_000, mes: 5, jurosMensal: 0, prazoMeses: 0, carenciaMeses: 0 },
  ];
  const c = capTable(m);
  perto(c.participacaoSocios, 0.9 * 0.8, 1e-9);
  perto(c.participacoes.reduce((s, p) => s + p.participacao, 0), 1, 1e-9);
  assert.deepEqual(c.semValuation, ['Sem preço']);
});

test('referências de mercado marcam o que está fora da faixa', () => {
  const r = calcularFinancas(exemplo());
  const ltv = r.referencias.find((x) => x.id === 'ltvcac')!;
  assert.equal(ltv.status, r.unit.ltvSobreCac! >= 3 ? 'ok' : 'atencao');
  assert.ok(r.referencias.some((x) => x.id === 'cobertura'));
});
