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
  /** Só para equity: valuation antes do aporte (pré-money), para montar o cap table. */
  valuationPreMoney?: number;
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
  /** Receita a mais que os clientes que ficam passam a pagar por mês (upgrades, mais usuários), em %. */
  expansaoMensal: number;
  /** Receita a menos que os clientes que ficam passam a pagar por mês (downgrades, descontos), em %. */
  contracaoMensal: number;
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
    unit: { cac: 0, churnMensal: 0, ticketMensal: 0, expansaoMensal: 0, contracaoMensal: 0 },
    valuation: {
      taxaDesconto: 40,
      crescimentoPerpetuo: 3,
      anoMultiplo: 3,
      multiploMin: 1,
      multiploMax: 3,
      berkus: { ideia: 0, prototipo: 0, equipe: 0, parcerias: 0, vendas: 0 },
    },
    rodada: { valorCaptado: 0, valuationPreMoney: 0 },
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
  /** Parte da receita bruta que vem de produtos recorrentes (assinaturas): o MRR do mês. */
  receitaRecorrente: number;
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
    let receitaRecorrente = 0;
    let custoVariavel = 0;
    for (const p of modelo.produtos) {
      const v = volumeNoMes(p, m, f);
      receitaBruta += v * num(p.preco);
      if (p.recorrente) receitaRecorrente += v * num(p.preco);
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
      mes: m, receitaBruta, receitaRecorrente, impostos, receitaLiquida, custoVariavel, despesasVariaveis, margemContribuicao,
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
  // rentabilidade
  margemBruta: number | null;
  margemContribuicao: number | null;
  margemEbitda: number | null;
  margemLiquida: number | null;
  roe: number | null;
  /** Lucro do ano ÷ ativo total no fim do ano. */
  roa: number | null;
  // crescimento
  /** Crescimento da receita bruta sobre o ano anterior. null no 1º ano. */
  crescimentoReceita: number | null;
  /** Crescimento médio mês a mês da receita bruta dentro do ano. */
  crescimentoMensalMedio: number | null;
  /** MRR do último mês do ano. */
  mrr: number;
  /** Receita recorrente anualizada: MRR do último mês × 12. */
  arr: number;
  // eficiência
  /** Queima líquida do ano ÷ ARR novo do ano. null se não queima ou se o ARR não cresce. */
  burnMultiple: number | null;
  /** Crescimento da receita + margem EBITDA. null no 1º ano. */
  regra40: number | null;
  // liquidez
  liquidezCorrente: number | null;
  /** Igual à corrente neste modelo, que não tem estoque. */
  liquidezSeca: number | null;
  /** Só o caixa ÷ obrigações de curto prazo. */
  liquidezImediata: number | null;
  /** Caixa + contas a receber − obrigações de curto prazo, em R$. */
  capitalGiro: number;
  // endividamento
  endividamentoGeral: number | null;
  dividaSobrePL: number | null;
  /** EBITDA ÷ juros do ano. null sem juros. */
  coberturaJuros: number | null;
  /** (Dívidas − caixa) ÷ EBITDA. null com EBITDA zero ou negativo, ou com caixa maior que a dívida. */
  dividaLiquidaSobreEbitda: number | null;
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
    const anterior = anos[a - 2];
    const receitaBruta = soma('receitaBruta');
    const ebitda = soma('ebitda');
    const juros = soma('juros');
    const mrr = fim.receitaRecorrente;
    const arr = mrr * 12;
    const arrAnterior = anterior ? anterior.indicadores.arr : 0;
    const queimaAno = -(soma('fluxoOperacional') - soma('investimentos'));
    const crescimentoReceita = anterior && anterior.receitaBruta > 0 ? receitaBruta / anterior.receitaBruta - 1 : null;
    const comVenda = fatia.filter((m) => m.receitaBruta > 0);
    const crescimentoMensalMedio = comVenda.length >= 2
      ? Math.pow(comVenda[comVenda.length - 1].receitaBruta / comVenda[0].receitaBruta, 1 / (comVenda.length - 1)) - 1
      : null;
    const margemEbitda = razao(ebitda, receitaLiquida);
    const liquidezCorrente = curtoPrazo > 1e-9 ? (fim.caixa + fim.contasReceber) / curtoPrazo : null;
    const ano: Ano = {
      ano: a,
      receitaBruta,
      impostos: soma('impostos'),
      receitaLiquida,
      custoVariavel,
      despesasVariaveis: soma('despesasVariaveis'),
      margemContribuicao: soma('margemContribuicao'),
      pessoal: soma('pessoal'),
      custosFixos: soma('custosFixos'),
      ebitda,
      depreciacao: soma('depreciacao'),
      juros,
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
        margemEbitda,
        margemLiquida: razao(lucroLiquido, receitaLiquida),
        roe: patrimonioLiquido > 0 ? lucroLiquido / patrimonioLiquido : null,
        roa: ativoTotal > 0 ? lucroLiquido / ativoTotal : null,
        crescimentoReceita,
        crescimentoMensalMedio,
        mrr,
        arr,
        burnMultiple: queimaAno > 0 && arr - arrAnterior > 0 ? queimaAno / (arr - arrAnterior) : null,
        regra40: crescimentoReceita !== null && margemEbitda !== null ? crescimentoReceita + margemEbitda : null,
        liquidezCorrente,
        liquidezSeca: liquidezCorrente,
        liquidezImediata: curtoPrazo > 1e-9 ? fim.caixa / curtoPrazo : null,
        capitalGiro: fim.caixa + fim.contasReceber - curtoPrazo,
        endividamentoGeral: razao(passivoTotal, ativoTotal),
        dividaSobrePL: patrimonioLiquido > 0 ? fim.dividas / patrimonioLiquido : null,
        coberturaJuros: juros > 1e-9 ? ebitda / juros : null,
        dividaLiquidaSobreEbitda: ebitda > 0 && fim.dividas - fim.caixa > 0 ? (fim.dividas - fim.caixa) / ebitda : null,
      },
    };
    anos.push(ano);
  }
  return anos;
}

export interface Saude {
  /** Tudo o que sai do caixa por mês (operação + investimentos), média dos 3 primeiros meses. */
  burnBruto: number;
  /** Prazo de recebimento − prazo de pagamento, em dias. Positivo = a empresa financia o cliente. */
  cicloCaixaDias: number;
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
  const burnBruto = primeiros.reduce((s, m) => s + m.pagamentosOperacionais + m.investimentos, 0) / 3;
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
    burnBruto,
    cicloCaixaDias: num(modelo.prazoRecebimentoDias) - num(modelo.prazoPagamentoDias),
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
  /** Retenção líquida de receita em 12 meses (NRR): churn, contração e expansão. */
  nrr: number | null;
  /** Retenção bruta de receita em 12 meses (GRR): só churn e contração, sem expansão. */
  grr: number | null;
  /** Receita perdida por mês com cancelamentos e contração, em %. */
  churnReceitaMensal: number;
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
    ...retencao(modelo, ticket),
  };
}

function retencao(modelo: ModeloFinanceiro, ticket: number) {
  const perda = Math.min(1, pct(modelo.unit.churnMensal) + pct(modelo.unit.contracaoMensal));
  const ganho = pct(modelo.unit.expansaoMensal);
  if (ticket <= 0) return { nrr: null, grr: null, churnReceitaMensal: perda };
  return {
    nrr: Math.pow(Math.max(0, 1 - perda + ganho), 12),
    grr: Math.pow(1 - perda, 12),
    churnReceitaMensal: perda,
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

// ---------------------------------------------------------------------------------------------
// Retorno do investimento
// ---------------------------------------------------------------------------------------------

export interface Retorno {
  /** Valor presente líquido do fluxo de caixa livre mensal de 5 anos, à taxa de desconto informada. */
  vpl: number | null;
  /** Taxa interna de retorno anual do fluxo de caixa livre. null se o fluxo não troca de sinal. */
  tir: number | null;
  /** Lucro líquido acumulado em 5 anos ÷ capital colocado pelos sócios e investidores. */
  roi: number | null;
  capitalInvestido: number;
}

function vplMensal(fluxos: number[], taxaMensal: number): number {
  return fluxos.reduce((s, f, i) => s + f / Math.pow(1 + taxaMensal, i + 1), 0);
}

/** TIR mensal por bisseção. Exige ao menos um fluxo negativo e um positivo. */
export function tirMensal(fluxos: number[]): number | null {
  if (!fluxos.some((f) => f < 0) || !fluxos.some((f) => f > 0)) return null;
  let lo = -0.99;
  let hi = 1;
  let vLo = vplMensal(fluxos, lo);
  const vHi = vplMensal(fluxos, hi);
  if (Math.sign(vLo) === Math.sign(vHi)) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const v = vplMensal(fluxos, mid);
    if (Math.abs(v) < 1e-7) return mid;
    if (Math.sign(v) === Math.sign(vLo)) { lo = mid; vLo = v; } else hi = mid;
  }
  return (lo + hi) / 2;
}

export function retorno(modelo: ModeloFinanceiro, meses: Mes[]): Retorno {
  const fluxos = meses.map((m) => m.fluxoOperacional + m.juros - m.investimentos);
  const r = pct(modelo.valuation.taxaDesconto);
  const taxaMensal = Math.pow(1 + r, 1 / 12) - 1;
  const tm = tirMensal(fluxos);
  const capitalInvestido = num(modelo.capitalInicial) + meses.reduce((s, m) => s + m.aportes, 0);
  const lucro = meses.reduce((s, m) => s + m.lucroLiquido, 0);
  return {
    vpl: r > 0 ? vplMensal(fluxos, taxaMensal) : null,
    tir: tm === null ? null : Math.pow(1 + tm, 12) - 1,
    roi: capitalInvestido > 0 ? lucro / capitalInvestido : null,
    capitalInvestido,
  };
}

// ---------------------------------------------------------------------------------------------
// Cap table
// ---------------------------------------------------------------------------------------------

export interface CapTable {
  rodadas: { descricao: string; mes: number; valor: number; preMoney: number; posMoney: number; participacao: number }[];
  /** Participação final de cada parte, depois de todas as rodadas com valuation. */
  participacoes: { nome: string; participacao: number }[];
  participacaoSocios: number;
  /** Aportes sem valuation pré-money: ficam fora do cap table. */
  semValuation: string[];
}

export function capTable(modelo: ModeloFinanceiro): CapTable {
  const aportes = modelo.captacoes
    .filter((c) => c.tipo === 'equity' && num(c.valor) > 0)
    .sort((a, b) => num(a.mes) - num(b.mes));
  const partes: { nome: string; participacao: number }[] = [{ nome: 'Sócios fundadores', participacao: 1 }];
  const rodadas: CapTable['rodadas'] = [];
  const semValuation: string[] = [];
  for (const c of aportes) {
    const pre = num(c.valuationPreMoney);
    const nome = c.descricao || `Aporte do mês ${num(c.mes)}`;
    if (pre <= 0) { semValuation.push(nome); continue; }
    const valor = num(c.valor);
    const pos = pre + valor;
    for (const p of partes) p.participacao *= pre / pos;
    partes.push({ nome, participacao: valor / pos });
    rodadas.push({ descricao: nome, mes: Math.max(1, Math.round(num(c.mes) || 1)), valor, preMoney: pre, posMoney: pos, participacao: valor / pos });
  }
  return { rodadas, participacoes: partes, participacaoSocios: partes[0].participacao, semValuation };
}

// ---------------------------------------------------------------------------------------------
// Referências de mercado
// ---------------------------------------------------------------------------------------------

export type StatusReferencia = 'ok' | 'atencao' | 'sem_dado' | 'informativo';

export interface Referencia {
  id: string;
  indicador: string;
  /** Valor já formatado para leitura. */
  valor: string;
  referencia: string;
  status: StatusReferencia;
  publico: 'investidores' | 'bancos' | 'gestao';
}

const fPct = (v: number) => `${(v * 100).toFixed(0)}%`;
const fX = (v: number) => `${v.toFixed(1).replace('.', ',')}×`;
const fMeses = (v: number) => `${v.toFixed(1).replace('.', ',')} meses`;

/**
 * Compara indicadores do cenário base com referências usuais do mercado.
 * São heurísticas de mercado, não regras: variam por setor e estágio.
 */
export function referencias(base: ResultadoCenario, unit: UnitEconomics): Referencia[] {
  const a1 = base.anos[0];
  const a2 = base.anos[1];
  const s = base.saude;
  const out: Referencia[] = [];
  const add = (r: Omit<Referencia, 'status'>, v: number | null, ok: (x: number) => boolean) =>
    out.push({ ...r, valor: v === null ? '—' : r.valor, status: v === null ? 'sem_dado' : ok(v) ? 'ok' : 'atencao' });

  add({ id: 'ltvcac', indicador: 'LTV ÷ CAC', valor: unit.ltvSobreCac === null ? '' : fX(unit.ltvSobreCac), referencia: 'pelo menos 3×', publico: 'investidores' },
    unit.ltvSobreCac, (x) => x >= 3);
  add({ id: 'paybackcac', indicador: 'Meses para recuperar o CAC', valor: unit.paybackCacMeses === null ? '' : fMeses(unit.paybackCacMeses), referencia: 'até 12 meses', publico: 'investidores' },
    unit.paybackCacMeses, (x) => x <= 12);
  add({ id: 'nrr', indicador: 'Retenção líquida de receita (NRR)', valor: unit.nrr === null ? '' : fPct(unit.nrr), referencia: '100% ou mais', publico: 'investidores' },
    unit.nrr, (x) => x >= 1);
  if (s.burnRate > 0) {
    add({ id: 'runway', indicador: 'Runway com o caixa inicial', valor: s.runwaySimples === null ? '' : fMeses(s.runwaySimples), referencia: '12 a 18 meses ou mais', publico: 'investidores' },
      s.runwaySimples, (x) => x >= 12);
  } else {
    out.push({ id: 'runway', indicador: 'Runway com o caixa inicial', valor: 'não queima caixa', referencia: '12 a 18 meses ou mais', status: 'ok', publico: 'investidores' });
  }
  add({ id: 'burnmultiple', indicador: 'Burn multiple (ano 1)', valor: a1.indicadores.burnMultiple === null ? '' : fX(a1.indicadores.burnMultiple), referencia: 'abaixo de 2× (abaixo de 1× é excelente)', publico: 'investidores' },
    a1.indicadores.burnMultiple, (x) => x < 2);
  add({ id: 'regra40', indicador: 'Regra dos 40 (ano 2)', valor: a2?.indicadores.regra40 == null ? '' : fPct(a2.indicadores.regra40), referencia: '40% ou mais', publico: 'investidores' },
    a2?.indicadores.regra40 ?? null, (x) => x >= 0.4);
  out.push({
    id: 'margembruta', indicador: 'Margem bruta (ano 1)', valor: a1.indicadores.margemBruta === null ? '—' : fPct(a1.indicadores.margemBruta),
    referencia: 'software costuma passar de 70%; varia muito por setor', status: a1.indicadores.margemBruta === null ? 'sem_dado' : 'informativo', publico: 'investidores',
  });
  const liq = a1.indicadores.liquidezCorrente;
  out.push({
    id: 'liquidez', indicador: 'Liquidez corrente (fim do ano 1)', valor: liq === null ? 'sem dívidas de curto prazo' : fX(liq),
    referencia: 'acima de 1×', status: liq === null || liq >= 1 ? 'ok' : 'atencao', publico: 'bancos',
  });
  const temDivida = base.anos.some((a) => a.dividas > 0 || a.juros > 0);
  if (temDivida) {
    const cob = base.anos.find((a) => a.indicadores.coberturaJuros !== null)?.indicadores.coberturaJuros ?? null;
    add({ id: 'cobertura', indicador: 'Cobertura de juros (1º ano com juros)', valor: cob === null ? '' : fX(cob), referencia: 'bancos costumam pedir de 1,5× a 3×', publico: 'bancos' },
      cob, (x) => x >= 1.5);
    if (a2 && a2.dividas - a2.caixa <= 0) {
      out.push({ id: 'dividaebitda', indicador: 'Dívida líquida ÷ EBITDA (ano 2)', valor: 'caixa maior que a dívida', referencia: 'até 3×', status: 'ok', publico: 'bancos' });
    } else {
      const dl = a2?.indicadores.dividaLiquidaSobreEbitda ?? null;
      add({ id: 'dividaebitda', indicador: 'Dívida líquida ÷ EBITDA (ano 2)', valor: dl === null ? '' : fX(dl), referencia: 'até 3×', publico: 'bancos' },
        dl, (x) => x <= 3);
    }
  }
  return out;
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
    out.push({ nivel: 'atencao', texto: `O caixa inicial cobre só ${s.runwaySimples.toFixed(1).replace('.', ',')} meses de queima. Startups costumam buscar pelo menos 12 a 18 meses.` });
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
  retorno: Retorno;
  capTable: CapTable;
  referencias: Referencia[];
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
  const unit = unitEconomics(modelo);
  return {
    cenarios,
    unit,
    retorno: retorno(modelo, base.meses),
    capTable: capTable(modelo),
    referencias: referencias(base, unit),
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
