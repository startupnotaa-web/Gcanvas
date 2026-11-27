/**
 * Glossário de captação e estruturação financeira. Definições de uso corrente no ecossistema de inovação
 * e venture capital. `fonte` fica null quando o termo é conceito próprio da plataforma ou ainda não foi conferido;
 * não citar como norma.
 */
export interface TermoGlossario {
  termo: string;
  definicao: string;
  formula?: string;
  fonte: string | null;
}

export const GLOSSARIO_INVESTIDOR: TermoGlossario[] = [
  { termo: 'Burn rate', definicao: 'Quanto de caixa a empresa consome por mês, sem contar entradas.', formula: 'saídas mensais − entradas mensais, quando positivo', fonte: 'Carta (carta.com/learn/startups/metrics/burn-rate/), que define o burn líquido como burn bruto menos a receita mensal' },
  { termo: 'Runway', definicao: 'Quantos meses o caixa atual aguenta com a queima atual.', formula: 'caixa ÷ burn rate', fonte: 'Stripe (stripe.com/resources/more/how-to-calculate-startup-runway), que define runway como o tempo em que a startup mantém o ritmo atual de gastos antes de ficar sem capital' },
  { termo: 'Ponto de equilíbrio', definicao: 'Receita mensal necessária para cobrir os custos fixos e os custos variáveis.', formula: 'custos fixos ÷ (1 − custos variáveis ÷ receita)', fonte: 'Sage (sage.com/en-us/blog/the-break-even-point-analysis-and-formula), com a fórmula pela margem de contribuição' },
  { termo: 'Pré-money', definicao: 'Valor da empresa antes de receber o aporte.', fonte: 'AngelList (angellist.com/learn/pre-money-valuation), que define pré-money como o valor da empresa antes de qualquer investimento externo' },
  { termo: 'Pós-money', definicao: 'Valor da empresa depois do aporte: pré-money somado ao valor captado.', formula: 'pré-money + aporte', fonte: 'Carta (carta.com/learn/startups/equity-management/private-company-valuations/pre-money-vs-post-money-valuations/)' },
  { termo: 'Diluição', definicao: 'Quanto os sócios atuais cedem da empresa ao receber investimento.', formula: 'aporte ÷ pós-money', fonte: 'Holloway (holloway.com/g/angel-investing/sections/dilution-from-selling-priced-shares-to-investors), que relaciona a diluição ao valor captado e ao pré-money' },
  { termo: 'SAFE', definicao: 'Instrumento em que o investidor aporta hoje e recebe participação futura, na próxima rodada de capital.', fonte: 'Y Combinator (ycombinator.com/safe) e Carta (carta.com/learn/startups/fundraising/convertible-securities/safes)' },
  { termo: 'Teto de valuation (valuation cap)', definicao: 'Valor máximo pelo qual o aporte de um SAFE ou de uma dívida conversível se converte em participação.', fonte: 'Carta (carta.com/learn/startups/fundraising/convertible-securities/safes) e Y Combinator (ycombinator.com/safe)' },
  { termo: 'CAC', definicao: 'Custo para conquistar um cliente novo: gastos com marketing e vendas dividido pelos clientes novos.', formula: 'gastos com aquisição ÷ clientes novos', fonte: 'Sage (sage.com, métricas de SaaS para investidores)' },
  { termo: 'LTV', definicao: 'Lucro esperado de um cliente ao longo do tempo em que ele permanece.', formula: 'contribuição mensal ÷ churn mensal', fonte: 'Breaking Into Wall Street (breakingintowallstreet.com) e CloudZero (cloudzero.com/blog/cloud-unit-economics)' },
  { termo: 'Payback do CAC', definicao: 'Tempo para o cliente pagar o custo de ter sido conquistado.', formula: 'CAC ÷ contribuição mensal', fonte: 'Sage (sage.com, exemplo de payback do CAC) e Rework (rework.com, referências de payback)' },
  { termo: 'MRR e ARR', definicao: 'Receita recorrente mensal e a mesma receita anualizada.', formula: 'MRR × 12 = ARR', fonte: 'Sage (sage.com, métricas de SaaS para investidores)' },
  { termo: 'Churn', definicao: 'Parcela da base de clientes que cancela num período.', formula: 'cancelamentos ÷ clientes no início do período', fonte: 'Sage (sage.com, métricas de SaaS para investidores)' },
  { termo: 'Uso dos recursos', definicao: 'Como o valor captado será distribuído entre os destinos, e se a soma fecha com o total.', fonte: null },
  { termo: 'Data room', definicao: 'Conjunto organizado de documentos que o investidor analisa na due diligence.', fonte: 'a16z (a16z.com/?p=16193), que descreve o data room como uma coleção de documentos para o investidor se atualizar sobre o negócio' },
  { termo: 'Pacto de sócios', definicao: 'Acordo entre sócios sobre governança, saídas e direitos de cada um. Tema jurídico: consulte um advogado.', fonte: 'Duncan Cotterill (duncancotterill.com/insights/what-is-a-shareholders-agreement-and-do-startup-founders-need-one/), que define o acordo de acionistas como contrato privado sobre como a empresa é governada' },
];
