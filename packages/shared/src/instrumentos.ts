/**
 * Comparação de instrumentos de captação. Cálculos simplificados e determinísticos, para comparar o efeito
 * de cada instrumento sobre a participação. Não consideram rodadas futuras, pool de opções, desconto nem
 * cláusulas do contrato: confirme com o advogado e o contador antes de decidir.
 */

const finito = (n: number) => Number.isFinite(n);

export type InstrumentoId = 'equity' | 'safe' | 'divida' | 'edital';

export interface EntradasInstrumentos {
  /** Valor que se quer captar, em R$. */
  valor: number;
  /** Pré-money da rodada de equity, em R$. */
  preMoney: number;
  /** Teto de valuation do SAFE, em R$. */
  tetoSafe: number;
  /** Teto de valuation da dívida conversível, em R$. */
  tetoDivida: number;
  /** Juros simples da dívida conversível, em % ao ano. */
  jurosDividaAno: number;
  /** Prazo da dívida até a conversão, em meses. */
  prazoDividaMeses: number;
}

export interface ResultadoInstrumento {
  instrumento: InstrumentoId;
  /** Participação do investidor, em %. Null quando não se aplica ou falta dado. */
  participacaoPct: number | null;
  /** Valor que converte em participação (principal com juros, na dívida). Null quando não se aplica. */
  valorConvertido: number | null;
  observacao: string;
}

/** Equity: o investidor compra participação pelo pré-money. */
export function participacaoEquity(valor: number, preMoney: number): number | null {
  if (!finito(valor) || !finito(preMoney) || valor <= 0 || preMoney <= 0) return null;
  return (valor / (preMoney + valor)) * 100;
}

/** SAFE: converte pelo teto, com aporte ÷ teto (simplificado). */
export function participacaoSafe(valor: number, teto: number): number | null {
  if (!finito(valor) || !finito(teto) || valor <= 0 || teto <= 0) return null;
  return (valor / teto) * 100;
}

/** Dívida conversível: principal com juros simples até a conversão, convertido pelo teto. */
export function participacaoDivida(
  valor: number, jurosAno: number, meses: number, teto: number,
): { participacaoPct: number; valorConvertido: number } | null {
  if (!finito(valor) || !finito(jurosAno) || !finito(meses) || !finito(teto)) return null;
  if (valor <= 0 || teto <= 0 || jurosAno < 0 || meses < 0) return null;
  const valorConvertido = valor * (1 + (jurosAno / 100) * (meses / 12));
  return { participacaoPct: (valorConvertido / teto) * 100, valorConvertido };
}

/** Compara os instrumentos com as mesmas entradas. Edital não diluiu, mas tem contrapartidas próprias. */
export function compararInstrumentos(e: EntradasInstrumentos): ResultadoInstrumento[] {
  const equity = participacaoEquity(e.valor, e.preMoney);
  const safe = participacaoSafe(e.valor, e.tetoSafe);
  const divida = participacaoDivida(e.valor, e.jurosDividaAno, e.prazoDividaMeses, e.tetoDivida);
  return [
    {
      instrumento: 'equity',
      participacaoPct: equity,
      valorConvertido: null,
      observacao: 'Participação fixa na data da rodada, pelo pré-money.',
    },
    {
      instrumento: 'safe',
      participacaoPct: safe,
      valorConvertido: null,
      observacao: 'Converte na próxima rodada pelo teto. Se a próxima rodada for menor que o teto, o preço de conversão é o menor valor.',
    },
    {
      instrumento: 'divida',
      participacaoPct: divida?.participacaoPct ?? null,
      valorConvertido: divida?.valorConvertido ?? null,
      observacao: 'Principal com juros simples até a conversão, convertido pelo teto. Vence em data fixa e pode exigir pagamento.',
    },
    {
      instrumento: 'edital',
      participacaoPct: null,
      valorConvertido: null,
      observacao: 'Não diluí participação, mas cada edital define contrapartidas, prazos e prestação de contas.',
    },
  ];
}
