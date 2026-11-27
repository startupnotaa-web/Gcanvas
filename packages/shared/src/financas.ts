/**
 * Motor do Plano Financeiro.
 *
 * Tudo aqui é cálculo determinístico a partir das premissas que a pessoa informa: nenhuma IA gera
 * números. O motor projeta 60 meses (5 anos) e monta, de forma consistente entre si, a DRE, o fluxo
 * de caixa e o balanço patrimonial. O balanço fecha por construção (ativo = passivo + PL) e há
 * teste para isso.
 *
 * Simplificações assumidas, ditas na tela:
 * - impostos como percentual sobre a receita bruta (o jeito do Simples Nacional e do Lucro Presumido
 *   simplificado) mais um valor fixo mensal opcional (o DAS do MEI); não há IR/CSLL sobre o lucro à parte;
 * - prazos de recebimento e pagamento arredondados para meses inteiros;
 * - empréstimos amortizados pelo SAC (parcelas de principal iguais), juros sobre o saldo devedor;
 * - depreciação linear.
 */

export type Regime = 'MEI' | 'SIMPLES' | 'PRESUMIDO' | 'OUTRO';
export type Nivel = 'ESSENCIAL' | 'TRACAO' | 'INVESTIDOR';
export type CenarioId = 'pessimista' | 'base' | 'otimista';

export interface Produto {
  id: string;
  nome: string;
  /** Preço de venda por unidade (ou mensalidade, se recorrente), em R$. */
  preco: number;
  /** Custo direto de cada unidade vendida (matéria-prima, frete, licença), em R$. */
  custoUnitario: number;
  /** Unidades vendidas (ou clientes ativos, se recorrente) no primeiro mês de venda. */
  volumeInicial: number;
  /** Crescimento do volume por mês durante o 1º ano, em %. */
  crescimentoMensalAno1: number;
  /** Crescimento do volume por ano a partir do 2º ano, em %. */
  crescimentoAnualDepois: number;
  /** Mês (1 a 60) em que as vendas começam. */
  inicioMes: number;
  recorrente: boolean;
}

export interface CustoFixo {
  id: string;
  nome: string;
  valorMensal: number;
  inicioMes: number;
  /** Reajuste aplicado a cada 12 meses, em %. */
  reajusteAnual: number;
}

export interface Pessoa {
  id: string;
  cargo: string;
  salario: number;
  /** Encargos e benefícios sobre o salário, em %. */
  encargos: number;
  inicioMes: number;
  quantidade: number;
}

export interface Investimento {
  id: string;
  item: string;
  valor: number;
  mes: number;
  /** Vida útil em meses, para a depreciação. 0 = não deprecia (ex.: depósito). */
  vidaUtilMeses: number;
}

export interface Captacao {
  id: string;
  tipo: 'equity' | 'divida';
  descricao: string;
  valor: number;
  mes: number;
  /** Só para dívida: juros ao mês, em %. */
  jurosMensal: number;
  /** Só para dívida: número de parcelas mensais de amortização. */
  prazoMeses: number;
  /** Só para dívida: meses de carência antes da primeira amortização (juros são pagos na carência). */
  carenciaMeses: number;
}

export interface FatoresCenario {
  /** Multiplica o volume inicial. 1 = igual à base. */
  volume: number;
  /** Multiplica as taxas de crescimento. 1 = igual à base. */
  crescimento: number;
}

export interface UnitEconomicsPremissas {
  /** Custo médio para conquistar um cliente novo (marketing + vendas), em R$. */
  cac: number;
  /** Percentual de clientes que cancelam por mês, em %. */
  churnMensal: number;
  /** Receita média por cliente por mês, em R$. 0 = usar a média dos produtos recorrentes. */
  ticketMensal: number;
}

export interface ValuationPremissas {
  /** Taxa de desconto anual do fluxo de caixa descontado, em %. */
  taxaDesconto: number;
  /** Crescimento anual na perpetuidade depois do 5º ano, em %. */
  crescimentoPerpetuo: number;
  /** Ano (1 a 5) cuja receita é usada no método de múltiplo. */
  anoMultiplo: number;
  multiploMin: number;
  multiploMax: number;
  /** Método Berkus: valor atribuído a cada um dos 5 fatores, em R$. */
  berkus: { ideia: number; prototipo: number; equipe: number; parcerias: number; vendas: number };
}

export interface RodadaPremissas {
  valorCaptado: number;
  valuationPreMoney: number;
}

export interface ModeloFinanceiro {
  versao: 1;
  nivel: Nivel;
  regime: Regime;
  /** Impostos sobre a receita bruta, em %. */
  impostoSobreReceita: number;
  /** Imposto fixo mensal (ex.: DAS do MEI), em R$. */
  impostoFixoMensal: number;
  /** Comissões, taxas de cartão e outras despesas que variam com a venda, em % da receita. */
  despesasVariaveis: number;
  prazoRecebimentoDias: number;
  prazoPagamentoDias: number;
  /** Dinheiro que os sócios colocam no início (capital social). */
  capitalInicial: number;
  produtos: Produto[];
  custosFixos: CustoFixo[];
  equipe: Pessoa[];
  investimentos: Investimento[];
  captacoes: Captacao[];
  cenarios: Record<CenarioId, FatoresCenario>;
  unit: UnitEconomicsPremissas;
  valuation: ValuationPremissas;
  rodada: RodadaPremissas;
  /** Destinos do valor captado (uso dos recursos). A soma deve fechar com valorCaptado. */
  usoRecursos: { nome: string; valor: number }[];
  /** Marcações do checklist de captação (data room e temas do pacto). Não avaliam os documentos. */
  checklists: { dataRoom: Record<string, string>; pacto: Record<string, boolean> };
  /** Parâmetros para comparar instrumentos de captação (SAFE e dívida conversível). Zero = não informado. */
  instrumentos: { tetoSafe: number; tetoDivida: number; jurosDividaAno: number; prazoDividaMeses: number };
}

export const MESES = 60;

export function modeloVazio(): ModeloFinanceiro {
  return {
    versao: 1,
    nivel: 'ESSENCIAL',
    regime: 'SIMPLES',
    impostoSobreReceita: 6,
    impostoFixoMensal: 0,
    despesasVariaveis: 0,
    prazoRecebimentoDias: 0,
    prazoPagamentoDias: 0,
    capitalInicial: 0,
    produtos: [],
    custosFixos: [],
    equipe: [],
    investimentos: [],
    captacoes: [],
    cenarios: {
      pessimista: { volume: 0.7, crescimento: 0.5 },
      base: { volume: 1, crescimento: 1 },
      otimista: { volume: 1.3, crescimento: 1.5 },
    },
    unit: { cac: 0, churnMensal: 0, ticketMensal: 0 },
    valuation: {
      taxaDesconto: 40,
      crescimentoPerpetuo: 3,
      anoMultiplo: 3,
      multiploMin: 1,
      multiploMax: 3,
      berkus: { ideia: 0, prototipo: 0, equipe: 0, parcerias: 0, vendas: 0 },
    },
    rodada: { valorCaptado: 0, valuationPreMoney: 0 },
    usoRecursos: [],
    checklists: { dataRoom: {}, pacto: {} },
    instrumentos: { tetoSafe: 0, tetoDivida: 0, jurosDividaAno: 0, prazoDividaMeses: 0 },
  };
}

/** Completa um modelo salvo (talvez de uma versão anterior ou parcial) com os valores padrão. */
export function normalizarModelo(bruto: unknown): ModeloFinanceiro {
  const base = modeloVazio();
  if (!bruto || typeof bruto !== 'object') return base;
  const m = bruto as Partial<ModeloFinanceiro>;
  return {
    ...base,
    ...m,
    versao: 1,
    produtos: Array.isArray(m.produtos) ? m.produtos : [],
    custosFixos: Array.isArray(m.custosFixos) ? m.custosFixos : [],
    equipe: Array.isArray(m.equipe) ? m.equipe : [],
    investimentos: Array.isArray(m.investimentos) ? m.investimentos : [],
    captacoes: Array.isArray(m.captacoes) ? m.captacoes : [],
    cenarios: { ...base.cenarios, ...(m.cenarios ?? {}) },
    unit: { ...base.unit, ...(m.unit ?? {}) },
    valuation: {
      ...base.valuation,
      ...(m.valuation ?? {}),
      berkus: { ...base.valuation.berkus, ...(m.valuation?.berkus ?? {}) },
    },
    rodada: { ...base.rodada, ...(m.rodada ?? {}) },
    usoRecursos: Array.isArray(m.usoRecursos) ? m.usoRecursos : base.usoRecursos,
    checklists: {
      dataRoom: { ...(m.checklists?.dataRoom ?? {}) },
      pacto: { ...(m.checklists?.pacto ?? {}) },
    },
    instrumentos: { ...base.instrumentos, ...(m.instrumentos ?? {}) },
  };
}

/**
 * Monta um modelo inicial a partir dos três números do plano financeiro antigo
 * (receita média, custos médios e investimento), para quem já tinha preenchido.
 */
export function modeloDeLegado(receita: number, custos: number, investimento: number): ModeloFinanceiro {
  const m = modeloVazio();
  if (receita > 0) {
    m.produtos.push({
      id: 'legado-receita', nome: 'Receita média (do plano anterior)', preco: receita, custoUnitario: 0,
      volumeInicial: 1, crescimentoMensalAno1: 0, crescimentoAnualDepois: 0, inicioMes: 1, recorrente: false,
    });
  }
  if (custos > 0) {
    m.custosFixos.push({ id: 'legado-custos', nome: 'Custos médios (do plano anterior)', valorMensal: custos, inicioMes: 1, reajusteAnual: 0 });
  }
  if (investimento > 0) {
    m.investimentos.push({ id: 'legado-invest', item: 'Investimento inicial (do plano anterior)', valor: investimento, mes: 1, vidaUtilMeses: 0 });
    m.capitalInicial = investimento;
  }
  return m;
}

// ---------------------------------------------------------------------------------------------
// Projeção mensal
// ---------------------------------------------------------------------------------------------

export interface Mes {
  mes: number;
  receitaBruta: number;
  impostos: number;
  receitaLiquida: number;
  custoVariavel: number;
  despesasVariaveis: number;
  margemContribuicao: number;
  pessoal: number;
  custosFixos: number;
  ebitda: number;
  depreciacao: number;
  juros: number;
  lucroLiquido: number;
  // caixa
  recebimentos: number;
  pagamentosOperacionais: number;
  fluxoOperacional: number;
  investimentos: number;
  aportes: number;
  emprestimos: number;
  amortizacoes: number;
  fluxoTotal: number;
  caixa: number;
  // balanço (fim do mês)
  contasReceber: number;
  imobilizado: number;
  contasPagar: number;
  dividas: number;
  capitalSocial: number;
  lucrosAcumulados: number;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const pct = (v: unknown) => num(v) / 100;
const mesesDeDias = (dias: number) => Math.max(0, Math.round(num(dias) / 30));

/** Volume de um produto no mês `m` (1 a 60), com os fatores do cenário. */
export function volumeNoMes(p: Produto, m: number, f: FatoresCenario = { volume: 1, crescimento: 1 }): number {
  const inicio = Math.max(1, Math.round(num(p.inicioMes) || 1));
  if (m < inicio) return 0;
  const g1 = pct(p.crescimentoMensalAno1) * f.crescimento;
  const gAnual = pct(p.crescimentoAnualDepois) * f.crescimento;
  const gDepois = Math.pow(1 + gAnual, 1 / 12) - 1;
  // O crescimento mensal do 1º ano vale até o mês 12 do projeto; depois, a taxa anual (convertida em mensal).
  const passosAno1 = Math.max(0, Math.min(m, 12) - inicio);
  const passosDepois = Math.max(0, m - Math.max(inicio, 12));
  return num(p.volumeInicial) * f.volume * Math.pow(1 + g1, passosAno1) * Math.pow(1 + gDepois, passosDepois);
}

function valorCustoFixo(c: CustoFixo, m: number): number {
  const inicio = Math.max(1, Math.round(num(c.inicioMes) || 1));
  if (m < inicio) return 0;
  const reajustes = Math.floor((m - 1) / 12);
  return num(c.valorMensal) * Math.pow(1 + pct(c.reajusteAnual), reajustes);
}

function valorPessoal(p: Pessoa, m: number): number {
  const inicio = Math.max(1, Math.round(num(p.inicioMes) || 1));
  if (m < inicio) return 0;
  return num(p.salario) * (1 + pct(p.encargos)) * Math.max(0, num(p.quantidade) || 1);
}

export function projetar(modelo: ModeloFinanceiro, cenario: CenarioId = 'base'): Mes[] {
  const f = modelo.cenarios[cenario] ?? { volume: 1, crescimento: 1 };
  const lagR = mesesDeDias(modelo.prazoRecebimentoDias);
  const lagP = mesesDeDias(modelo.prazoPagamentoDias);

  const receitas: number[] = [];
  const variaveis: number[] = [];
  const meses: Mes[] = [];

  let caixa = num(modelo.capitalInicial);
  let capitalSocial = num(modelo.capitalInicial);
  let lucrosAcumulados = 0;
  let imobilizadoBruto = 0;
  let depreciacaoAcumulada = 0;

  // Dívidas: saldo por captação.
  const dividas = modelo.captacoes.filter((c) => c.tipo === 'divida');
  const saldoDivida = new Map<string, number>(dividas.map((d) => [d.id, 0]));

  for (let m = 1; m <= MESES; m++) {
    let receitaBruta = 0;
    let custoVariavel = 0;
    for (const p of modelo.produtos) {
      const v = volumeNoMes(p, m, f);
      receitaBruta += v * num(p.preco);
      custoVariavel += v * num(p.custoUnitario);
    }
    const impostos = receitaBruta * pct(modelo.impostoSobreReceita) + num(modelo.impostoFixoMensal);
    const despesasVariaveis = receitaBruta * pct(modelo.despesasVariaveis);
    const receitaLiquida = receitaBruta - impostos;
    const margemContribuicao = receitaLiquida - custoVariavel - despesasVariaveis;
    const pessoal = modelo.equipe.reduce((s, p) => s + valorPessoal(p, m), 0);
    const custosFixos = modelo.custosFixos.reduce((s, c) => s + valorCustoFixo(c, m), 0);
    const ebitda = margemContribuicao - pessoal - custosFixos;

    // Investimentos (CAPEX) e depreciação.
    let capex = 0;
    let depreciacao = 0;
    for (const inv of modelo.investimentos) {
      const mesInv = Math.max(1, Math.round(num(inv.mes) || 1));
      if (mesInv === m) capex += num(inv.valor);
      const vida = Math.round(num(inv.vidaUtilMeses));
      if (vida > 0 && m > mesInv && m <= mesInv + vida) depreciacao += num(inv.valor) / vida;
    }
    imobilizadoBruto += capex;
    depreciacaoAcumulada += depreciacao;

    // Captações.
    let aportes = 0;
    let emprestimos = 0;
    let amortizacoes = 0;
    let juros = 0;
    for (const c of modelo.captacoes) {
      const mesC = Math.max(1, Math.round(num(c.mes) || 1));
      if (c.tipo === 'equity') {
        if (mesC === m) aportes += num(c.valor);
        continue;
      }
      const saldoInicio = saldoDivida.get(c.id) ?? 0;
      juros += saldoInicio * pct(c.jurosMensal);
      const prazo = Math.max(1, Math.round(num(c.prazoMeses) || 1));
      const primeiraAmort = mesC + 1 + Math.max(0, Math.round(num(c.carenciaMeses)));
      let saldo = saldoInicio;
      if (m >= primeiraAmort && m < primeiraAmort + prazo && saldo > 0) {
        const parcela = Math.min(saldo, num(c.valor) / prazo);
        amortizacoes += parcela;
        saldo -= parcela;
      }
      if (mesC === m) {
        emprestimos += num(c.valor);
        saldo += num(c.valor);
      }
      saldoDivida.set(c.id, saldo);
    }

    const lucroLiquido = ebitda - depreciacao - juros;

    // Caixa: receitas entram com atraso de lagR meses; custos variáveis e despesas variáveis saem com
    // atraso de lagP meses; impostos, pessoal, custos fixos e juros saem no mês.
    receitas.push(receitaBruta);
    variaveis.push(custoVariavel + despesasVariaveis);
    const recebimentos = m - lagR >= 1 ? receitas[m - lagR - 1] : 0;
    const variaveisPagos = m - lagP >= 1 ? variaveis[m - lagP - 1] : 0;
    const pagamentosOperacionais = impostos + pessoal + custosFixos + variaveisPagos + juros;
    const fluxoOperacional = recebimentos - pagamentosOperacionais;
    const fluxoTotal = fluxoOperacional - capex + aportes + emprestimos - amortizacoes;
    caixa += fluxoTotal;

    capitalSocial += aportes;
    lucrosAcumulados += lucroLiquido;

    let contasReceber = 0;
    for (let k = 0; k < lagR && m - k >= 1; k++) contasReceber += receitas[m - k - 1];
    let contasPagar = 0;
    for (let k = 0; k < lagP && m - k >= 1; k++) contasPagar += variaveis[m - k - 1];
    let totalDividas = 0;
    for (const s of saldoDivida.values()) totalDividas += s;

    meses.push({
      mes: m, receitaBruta, impostos, receitaLiquida, custoVariavel, despesasVariaveis, margemContribuicao,
      pessoal, custosFixos, ebitda, depreciacao, juros, lucroLiquido,
      recebimentos, pagamentosOperacionais, fluxoOperacional, investimentos: capex, aportes, emprestimos, amortizacoes,
      fluxoTotal, caixa,
      contasReceber, imobilizado: imobilizadoBruto - depreciacaoAcumulada, contasPagar, dividas: totalDividas,
      capitalSocial, lucrosAcumulados,
    });
  }
  return meses;
}

// ---------------------------------------------------------------------------------------------
// Agregações e indicadores
// ---------------------------------------------------------------------------------------------

export interface Ano {
  ano: number;
  receitaBruta: number;
  impostos: number;
  receitaLiquida: number;
  custoVariavel: number;
  despesasVariaveis: number;
  margemContribuicao: number;
  pessoal: number;
  custosFixos: number;
  ebitda: number;
  depreciacao: number;
  juros: number;
  lucroLiquido: number;
  fluxoOperacional: number;
  investimentos: number;
  aportes: number;
  emprestimos: number;
  amortizacoes: number;
  fluxoTotal: number;
  /** Fluxo de caixa livre (operacional − investimentos, antes de juros e captações). */
  fluxoLivre: number;
  // balanço no fim do ano
  caixa: number;
  contasReceber: number;
  imobilizado: number;
  ativoTotal: number;
  contasPagar: number;
  dividas: number;
  passivoTotal: number;
  capitalSocial: number;
  lucrosAcumulados: number;
  patrimonioLiquido: number;
  indicadores: Indicadores;
}

export interface Indicadores {
  margemBruta: number | null;
  margemContribuicao: number | null;
  margemEbitda: number | null;
  margemLiquida: number | null;
  roe: number | null;
  liquidezCorrente: number | null;
  endividamentoGeral: number | null;
  dividaSobrePL: number | null;
}

const razao = (a: number, b: number) => (Math.abs(b) > 1e-9 ? a / b : null);

export function anualizar(meses: Mes[]): Ano[] {
  const anos: Ano[] = [];
  for (let a = 1; a <= MESES / 12; a++) {
    const fatia = meses.slice((a - 1) * 12, a * 12);
    const soma = (k: keyof Mes) => fatia.reduce((s, m) => s + (m[k] as number), 0);
    const fim = fatia[fatia.length - 1];
    const ativoTotal = fim.caixa + fim.contasReceber + fim.imobilizado;
    const passivoTotal = fim.contasPagar + fim.dividas;
    const patrimonioLiquido = fim.capitalSocial + fim.lucrosAcumulados;
    const receitaLiquida = soma('receitaLiquida');
    const custoVariavel = soma('custoVariavel');
    const lucroLiquido = soma('lucroLiquido');
    // Dívida de curto prazo ≈ amortizações que vencem nos 12 meses seguintes.
    const proximos = meses.slice(a * 12, a * 12 + 12);
    const curtoPrazo = fim.contasPagar + proximos.reduce((s, m) => s + m.amortizacoes, 0);
    const ano: Ano = {
      ano: a,
      receitaBruta: soma('receitaBruta'),
      impostos: soma('impostos'),
      receitaLiquida,
      custoVariavel,
      despesasVariaveis: soma('despesasVariaveis'),
      margemContribuicao: soma('margemContribuicao'),
      pessoal: soma('pessoal'),
      custosFixos: soma('custosFixos'),
      ebitda: soma('ebitda'),
      depreciacao: soma('depreciacao'),
      juros: soma('juros'),
      lucroLiquido,
      fluxoOperacional: soma('fluxoOperacional'),
      investimentos: soma('investimentos'),
      aportes: soma('aportes'),
      emprestimos: soma('emprestimos'),
      amortizacoes: soma('amortizacoes'),
      fluxoTotal: soma('fluxoTotal'),
      fluxoLivre: soma('fluxoOperacional') + soma('juros') - soma('investimentos'),
      caixa: fim.caixa,
      contasReceber: fim.contasReceber,
      imobilizado: fim.imobilizado,
      ativoTotal,
      contasPagar: fim.contasPagar,
      dividas: fim.dividas,
      passivoTotal,
      capitalSocial: fim.capitalSocial,
      lucrosAcumulados: fim.lucrosAcumulados,
      patrimonioLiquido,
      indicadores: {
        margemBruta: razao(receitaLiquida - custoVariavel, receitaLiquida),
        margemContribuicao: razao(soma('margemContribuicao'), receitaLiquida),
        margemEbitda: razao(soma('ebitda'), receitaLiquida),
        margemLiquida: razao(lucroLiquido, receitaLiquida),
        roe: patrimonioLiquido > 0 ? lucroLiquido / patrimonioLiquido : null,
        liquidezCorrente: curtoPrazo > 1e-9 ? (fim.caixa + fim.contasReceber) / curtoPrazo : null,
        endividamentoGeral: razao(passivoTotal, ativoTotal),
        dividaSobrePL: patrimonioLiquido > 0 ? fim.dividas / patrimonioLiquido : null,
      },
    };
    anos.push(ano);
  }
  return anos;
}

export interface Saude {
  /** Queima líquida média de caixa nos 3 primeiros meses (operação + investimentos), em R$/mês. 0 = não queima. */
  burnRate: number;
  /** Meses que o caixa inicial cobre ao ritmo do burn rate. null = não queima caixa. */
  runwaySimples: number | null;
  /** Primeiro mês em que o caixa projetado fica negativo. null = não fica negativo em 60 meses. */
  mesCaixaNegativo: number | null;
  /** Quanto falta de dinheiro no pior momento, sem contar captações. 0 = não falta. */
  necessidadeCapital: number;
  /** Mês em que o caixa projetado (sem captações) é mais baixo. */
  mesPiorCaixa: number;
  /** Primeiro mês com EBITDA positivo. */
  mesEquilibrioOperacional: number | null;
  /** Receita mensal necessária para cobrir os custos fixos, no 1º mês com vendas. */
  receitaEquilibrio: number | null;
  /** Mês em que o lucro acumulado devolve o investimento (capex). */
  mesPayback: number | null;
}

export function saude(modelo: ModeloFinanceiro, meses: Mes[]): Saude {
  const primeiros = meses.slice(0, 3);
  const queima = primeiros.reduce((s, m) => s + (m.fluxoOperacional - m.investimentos), 0) / 3;
  const burnRate = queima < 0 ? -queima : 0;
  const caixaInicial = num(modelo.capitalInicial);
  const runwaySimples = burnRate > 0 ? caixaInicial / burnRate : null;

  const negativo = meses.find((m) => m.caixa < -0.005);

  // Caixa sem nenhuma captação nem capital inicial: mostra o tamanho do buraco.
  let acumulado = 0;
  let pior = 0;
  let mesPior = 1;
  for (const m of meses) {
    acumulado += m.fluxoOperacional + m.juros - m.investimentos;
    if (acumulado < pior) {
      pior = acumulado;
      mesPior = m.mes;
    }
  }

  const equilibrio = meses.find((m) => m.receitaBruta > 0 && m.ebitda >= 0);

  const primeiroComVenda = meses.find((m) => m.receitaBruta > 0);
  let receitaEquilibrio: number | null = null;
  if (primeiroComVenda) {
    // O imposto fixo (DAS) entra nos impostos do mês; para o equilíbrio ele é custo fixo, não variável.
    const impostoFixo = num(modelo.impostoFixoMensal);
    const fixos = primeiroComVenda.pessoal + primeiroComVenda.custosFixos + impostoFixo;
    const mcPct = (primeiroComVenda.margemContribuicao + impostoFixo) / primeiroComVenda.receitaBruta;
    if (mcPct > 0) receitaEquilibrio = fixos / mcPct;
  }

  const capexTotal = meses.reduce((s, m) => s + m.investimentos, 0);
  let mesPayback: number | null = null;
  if (capexTotal > 0) {
    let lucro = 0;
    for (const m of meses) {
      lucro += m.lucroLiquido + m.depreciacao;
      if (lucro >= capexTotal) {
        mesPayback = m.mes;
        break;
      }
    }
  }

  return {
    burnRate,
    runwaySimples,
    mesCaixaNegativo: negativo ? negativo.mes : null,
    necessidadeCapital: -pior,
    mesPiorCaixa: mesPior,
    mesEquilibrioOperacional: equilibrio ? equilibrio.mes : null,
    receitaEquilibrio,
    mesPayback,
  };
}

export interface UnitEconomics {
  ticketMensal: number;
  margemPct: number | null;
  ltv: number | null;
  ltvSobreCac: number | null;
  paybackCacMeses: number | null;
  vidaMediaMeses: number | null;
}

export function unitEconomics(modelo: ModeloFinanceiro): UnitEconomics {
  const recorrentes = modelo.produtos.filter((p) => p.recorrente && num(p.preco) > 0);
  const ticketMedioProdutos = recorrentes.length
    ? recorrentes.reduce((s, p) => s + num(p.preco), 0) / recorrentes.length
    : 0;
  const ticket = num(modelo.unit.ticketMensal) > 0 ? num(modelo.unit.ticketMensal) : ticketMedioProdutos;
  const custoMedio = recorrentes.length
    ? recorrentes.reduce((s, p) => s + num(p.custoUnitario), 0) / recorrentes.length
    : 0;
  const margemUnit = ticket > 0
    ? (ticket * (1 - pct(modelo.impostoSobreReceita) - pct(modelo.despesasVariaveis)) - custoMedio) / ticket
    : null;
  const churn = pct(modelo.unit.churnMensal);
  const cac = num(modelo.unit.cac);
  const contribMensal = margemUnit !== null ? ticket * margemUnit : null;
  const ltv = contribMensal !== null && churn > 0 ? contribMensal / churn : null;
  return {
    ticketMensal: ticket,
    margemPct: margemUnit,
    ltv,
    ltvSobreCac: ltv !== null && cac > 0 ? ltv / cac : null,
    paybackCacMeses: contribMensal !== null && contribMensal > 0 && cac > 0 ? cac / contribMensal : null,
    vidaMediaMeses: churn > 0 ? 1 / churn : null,
  };
}

export interface Valuation {
  dcf: number | null;
  /** Por que o DCF não se aplica, quando não se aplica. */
  dcfMotivo: string | null;
  multiploMin: number | null;
  multiploMax: number | null;
  berkus: number;
  faixaMin: number | null;
  faixaMax: number | null;
}

export function valuation(modelo: ModeloFinanceiro, anos: Ano[]): Valuation {
  const r = pct(modelo.valuation.taxaDesconto);
  const g = pct(modelo.valuation.crescimentoPerpetuo);
  let dcf: number | null = null;
  let dcfMotivo: string | null = null;
  if (r <= 0) {
    dcfMotivo = 'Informe uma taxa de desconto maior que zero.';
  } else if (r <= g) {
    dcfMotivo = 'A taxa de desconto precisa ser maior que o crescimento na perpetuidade.';
  } else {
    let vp = 0;
    anos.forEach((a, i) => { vp += a.fluxoLivre / Math.pow(1 + r, i + 1); });
    const ultimo = anos[anos.length - 1].fluxoLivre;
    if (ultimo > 0) vp += (ultimo * (1 + g)) / (r - g) / Math.pow(1 + r, anos.length);
    if (vp > 0) dcf = vp;
    else dcfMotivo = 'O fluxo de caixa projetado não gera valor positivo em 5 anos.';
  }

  const ano = anos[Math.min(anos.length, Math.max(1, Math.round(num(modelo.valuation.anoMultiplo) || 3))) - 1];
  const receitaRef = ano ? ano.receitaBruta : 0;
  const multiploMin = receitaRef > 0 ? receitaRef * num(modelo.valuation.multiploMin) : null;
  const multiploMax = receitaRef > 0 ? receitaRef * num(modelo.valuation.multiploMax) : null;

  const b = modelo.valuation.berkus;
  const berkus = num(b.ideia) + num(b.prototipo) + num(b.equipe) + num(b.parcerias) + num(b.vendas);

  const valores = [dcf, multiploMin, multiploMax, berkus > 0 ? berkus : null].filter((v): v is number => v !== null && v > 0);
  return {
    dcf,
    dcfMotivo,
    multiploMin,
    multiploMax,
    berkus,
    faixaMin: valores.length ? Math.min(...valores) : null,
    faixaMax: valores.length ? Math.max(...valores) : null,
  };
}

export interface Rodada {
  posMoney: number | null;
  participacaoInvestidor: number | null;
  participacaoSocios: number | null;
}

export function rodada(modelo: ModeloFinanceiro): Rodada {
  const pre = num(modelo.rodada.valuationPreMoney);
  const cap = num(modelo.rodada.valorCaptado);
  if (pre <= 0 || cap <= 0) return { posMoney: null, participacaoInvestidor: null, participacaoSocios: null };
  const pos = pre + cap;
  return { posMoney: pos, participacaoInvestidor: cap / pos, participacaoSocios: pre / pos };
}

export interface Alerta {
  nivel: 'atencao' | 'critico';
  texto: string;
}

/** Avisos determinísticos sobre premissas e resultados. Não substituem a análise de um contador. */
export function alertas(modelo: ModeloFinanceiro, meses: Mes[], s: Saude): Alerta[] {
  const out: Alerta[] = [];
  for (const p of modelo.produtos) {
    if (num(p.preco) > 0 && num(p.custoUnitario) >= num(p.preco)) {
      out.push({ nivel: 'critico', texto: `"${p.nome || 'Produto'}" custa mais para entregar do que o preço de venda: cada venda dá prejuízo.` });
    }
    if (num(p.crescimentoMensalAno1) > 20) {
      out.push({ nivel: 'atencao', texto: `"${p.nome || 'Produto'}" cresce ${num(p.crescimentoMensalAno1)}% ao mês no 1º ano. Isso só se sustenta com evidência de vendas; confira a premissa.` });
    }
  }
  if (modelo.produtos.length === 0) out.push({ nivel: 'atencao', texto: 'Cadastre pelo menos um produto ou serviço para projetar a receita.' });
  if (s.mesCaixaNegativo !== null) {
    out.push({ nivel: 'critico', texto: `O caixa fica negativo no mês ${s.mesCaixaNegativo}. Antes disso é preciso captar ou cortar custos.` });
  }
  if (s.runwaySimples !== null && s.runwaySimples < 6) {
    out.push({ nivel: 'atencao', texto: `O caixa inicial cobre só ${s.runwaySimples.toFixed(1).replace('.', ',')} meses de queima. Quantos meses de caixa a rodada precisa cobrir depende do estágio e do plano; confirme a referência com o seu mentor.` });
  }
  if (s.mesEquilibrioOperacional === null && meses.some((m) => m.receitaBruta > 0)) {
    out.push({ nivel: 'atencao', texto: 'A operação não chega ao equilíbrio (EBITDA positivo) em 5 anos com essas premissas.' });
  }
  return out;
}

export interface ResultadoCenario {
  meses: Mes[];
  anos: Ano[];
  saude: Saude;
}

export interface ResultadoFinanceiro {
  cenarios: Record<CenarioId, ResultadoCenario>;
  unit: UnitEconomics;
  valuation: Valuation;
  rodada: Rodada;
  alertas: Alerta[];
  /** Resumo para os campos antigos do módulo (lidos por exportação e pitch). */
  resumo: { receitaMediaMensalAno1: number; custoMedioMensalAno1: number; necessidadeCapital: number };
}

export function calcularFinancas(bruto: unknown): ResultadoFinanceiro {
  const modelo = normalizarModelo(bruto);
  const ids: CenarioId[] = ['pessimista', 'base', 'otimista'];
  const cenarios = {} as Record<CenarioId, ResultadoCenario>;
  for (const id of ids) {
    const meses = projetar(modelo, id);
    cenarios[id] = { meses, anos: anualizar(meses), saude: saude(modelo, meses) };
  }
  const base = cenarios.base;
  const ano1 = base.anos[0];
  return {
    cenarios,
    unit: unitEconomics(modelo),
    valuation: valuation(modelo, base.anos),
    rodada: rodada(modelo),
    alertas: alertas(modelo, base.meses, base.saude),
    resumo: {
      receitaMediaMensalAno1: ano1.receitaBruta / 12,
      custoMedioMensalAno1: (ano1.impostos + ano1.custoVariavel + ano1.despesasVariaveis + ano1.pessoal + ano1.custosFixos) / 12,
      necessidadeCapital: base.saude.necessidadeCapital,
    },
  };
}
