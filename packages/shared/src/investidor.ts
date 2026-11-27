/**
 * Indicadores de estruturação e captação. Cálculos determinísticos sobre números informados pelo aluno.
 * Não dão nota e não dizem se a startup está pronta para captar: mostram a conta e o que falta.
 */

const finito = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Uso dos recursos: divide a rodada por destino e confere se fecha com o valor captado. */
export interface UsoRecursos {
  totalCaptado: number;
  alocado: number;
  /** Positivo: sobra sem destino. Negativo: destinos somam mais que o captado. */
  diferenca: number;
  itens: { nome: string; valor: number; percentual: number | null }[];
  fecha: boolean;
}

export function usoDosRecursos(totalCaptado: number, itens: { nome: string; valor: number }[]): UsoRecursos {
  const limpos = itens.filter((i) => i.nome.trim() && finito(i.valor) && i.valor > 0);
  const alocado = limpos.reduce((s, i) => s + i.valor, 0);
  const total = finito(totalCaptado) && totalCaptado > 0 ? totalCaptado : 0;
  const diferenca = total - alocado;
  return {
    totalCaptado: total,
    alocado,
    diferenca,
    itens: limpos.map((i) => ({ nome: i.nome.trim(), valor: i.valor, percentual: total > 0 ? (i.valor / total) * 100 : null })),
    fecha: total > 0 && Math.abs(diferenca) < 0.005,
  };
}

/** Diluição numa rodada de participação direta (equity): pós-money = pré-money + aporte. */
export interface Diluicao {
  posMoney: number | null;
  participacaoInvestidor: number | null;
  participacaoSocios: number | null;
}

export function diluicaoEquity(preMoney: number, aporte: number): Diluicao {
  if (!finito(preMoney) || !finito(aporte) || preMoney <= 0 || aporte <= 0) {
    return { posMoney: null, participacaoInvestidor: null, participacaoSocios: null };
  }
  const pos = preMoney + aporte;
  return { posMoney: pos, participacaoInvestidor: (aporte / pos) * 100, participacaoSocios: (preMoney / pos) * 100 };
}

/**
 * Participação do investidor num SAFE com teto (valuation cap) em modelo pós-money, na simplificação
 * usual: aporte ÷ teto. Não considera desconto, rodadas seguintes nem o contrato. Conferir com o contrato.
 */
export function participacaoSafeTeto(aporte: number, tetoValuation: number): number | null {
  if (!finito(aporte) || !finito(tetoValuation) || aporte <= 0 || tetoValuation <= 0) return null;
  return (aporte / tetoValuation) * 100;
}

/** Queima líquida mensal: quanto de caixa sai por mês, quando a operação não se paga. Null se não queima. */
export function queimaMensal(saidasMensais: number, entradasMensais: number): number | null {
  if (!finito(saidasMensais) || !finito(entradasMensais)) return null;
  const queima = saidasMensais - entradasMensais;
  return queima > 0 ? queima : null;
}

/** Recorrência: MRR é a soma das receitas recorrentes do mês; ARR é o MRR de 12 meses. */
export function recorrencia(receitasRecorrentesMensais: number[]) {
  const validas = receitasRecorrentesMensais.filter((n) => finito(n) && n >= 0);
  if (validas.length === 0) return { mrr: null, arr: null };
  const mrr = validas.reduce((s, n) => s + n, 0);
  return { mrr, arr: mrr * 12 };
}

/** Churn mensal de clientes: cancelamentos no mês sobre a base no início do mês. Retenção é o complemento. */
export function churnMensal(clientesNoInicio: number, cancelamentos: number) {
  if (!finito(clientesNoInicio) || !finito(cancelamentos) || clientesNoInicio <= 0 || cancelamentos < 0) {
    return { churnPct: null, retencaoPct: null };
  }
  const churn = Math.min(100, (cancelamentos / clientesNoInicio) * 100);
  return { churnPct: churn, retencaoPct: 100 - churn };
}

/** Cenários: o aluno informa o fator de cada cenário sobre a projeção base. Nenhum valor padrão é imposto. */
export function cenarios(baseMensal: number[], fatores: { nome: string; fator: number }[]) {
  return fatores
    .filter((f) => finito(f.fator) && f.fator >= 0)
    .map((f) => ({ nome: f.nome, valores: baseMensal.map((v) => (finito(v) ? v * f.fator : 0)) }));
}
