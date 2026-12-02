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
  { termo: 'Burn rate', definicao: 'Quanto de caixa a empresa consome por mês. Burn bruto é o total de gastos mensais; burn líquido é o burn bruto menos a receita mensal.', formula: 'saídas mensais − entradas mensais, quando positivo', fonte: 'Carta, página de burn rate (carta.com/learn/startups/metrics/burn-rate/)' },
  { termo: 'Runway', definicao: 'Quantos meses o caixa atual aguenta no ritmo de gastos atual. A conta básica não inclui gastos não mensais, custos pontuais previstos nem quedas sazonais de receita; incluí-los torna a estimativa mais conservadora.', formula: 'caixa ÷ burn líquido mensal', fonte: 'Stripe, como calcular o runway de uma startup (stripe.com/resources/more/how-to-calculate-startup-runway)' },
  { termo: 'Ponto de equilíbrio', definicao: 'Receita mensal necessária para cobrir custos fixos e variáveis.', formula: 'custos fixos ÷ margem de contribuição', fonte: 'Sage, análise do ponto de equilíbrio (sage.com/en-us/blog/the-break-even-point-analysis-and-formula/)' },
  { termo: 'Pré-money', definicao: 'Valor da empresa antes de receber o aporte.', fonte: 'Carta, pré-money e pós-money (carta.com/learn/startups/equity-management/private-company-valuations/pre-money-vs-post-money-valuations/)' },
  { termo: 'Pós-money', definicao: 'Valor da empresa depois do aporte.', formula: 'pré-money + aporte', fonte: 'Carta, pré-money e pós-money (carta.com/learn/startups/equity-management/private-company-valuations/pre-money-vs-post-money-valuations/)' },
  { termo: 'Diluição', definicao: 'Quanto os sócios atuais cedem da empresa ao receber investimento.', formula: 'aporte ÷ pós-money (participação do investidor)', fonte: 'CRV, pre-money valuation (crv.com/content/pre-money-valuation)' },
  { termo: 'SAFE', definicao: 'Instrumento em que o investidor aporta hoje e recebe participação futura, na próxima rodada de capital.', fonte: 'Y Combinator, SAFE (ycombinator.com/safe/)' },
  { termo: 'Teto de valuation (valuation cap)', definicao: 'Valor máximo pelo qual o aporte de um SAFE ou de uma dívida conversível se converte em participação.', fonte: 'Stripe, o que é um SAFE da YC (stripe.com/au/resources/more/what-is-a-yc-safe)' },
  { termo: 'CAC', definicao: 'Custo para conquistar um cliente novo: gastos com aquisição dividido pelos clientes novos.', formula: 'gastos com aquisição ÷ clientes novos', fonte: 'Stripe, CAC payback period (stripe.com/en-cn/resources/more/what-is-the-cac-payback-period)' },
  { termo: 'LTV', definicao: 'Lucro esperado de um cliente enquanto ele permanece. Não use como projeção sem conferir a retenção por coorte: a taxa média de churn tende a distorcer o resultado.', formula: 'ARPA (receita média por conta) ÷ churn', fonte: 'ChartMogul, SaaS LTV report (chartmogul.com/reports/saas-ltv-report/)' },
  { termo: 'Payback do CAC', definicao: 'Tempo para o cliente pagar o custo de ter sido conquistado.', formula: 'CAC ÷ lucro mensal por cliente', fonte: 'Stripe, CAC payback period (stripe.com/en-cn/resources/more/what-is-the-cac-payback-period)' },
  { termo: 'MRR e ARR', definicao: 'MRR é a receita recorrente mensal. ARR é a mesma receita anualizada, mas a sigla tem dois sentidos (Annual Recurring Revenue, que só conta contratos de 12 meses ou mais, e Annualized Run Rate). Diga qual está usando.', formula: 'MRR × 12 = ARR', fonte: 'Stripe, guia de ARR (stripe.com/in/resources/more/what-is-annual-recurring-revenue-a-guide-for-saas-businesses); ChartMogul, glossário de ARR (chartmogul.com/saas-metrics/arr/)' },
  { termo: 'Churn', definicao: 'Parcela da base de clientes que cancela no período.', formula: 'clientes perdidos no mês ÷ clientes no início do mês × 100 (churn mensal)', fonte: 'Stripe, Monthly churn 101 (stripe.com/resources/more/monthly-churn-101)' },
  { termo: 'Uso dos recursos', definicao: 'Como o valor captado será distribuído entre os destinos, e se a soma fecha com o total.', fonte: null },
  { termo: 'Data room', definicao: 'Conjunto organizado de documentos que o investidor analisa na due diligence.', fonte: 'a16z, guia de data rooms (a16z.com/the-insiders-guide-to-data-rooms-what-to-know-before-you-raise/)' },
  { termo: 'Pacto de sócios', definicao: 'Acordo entre sócios sobre governança, saídas e direitos de cada um. Tema jurídico: consulte um advogado.', fonte: 'Lei 6.404/1976, art. 118, para sociedade anônima (planalto.gov.br). Em sociedade limitada, a aplicação ainda depende de confirmação por advogado.' },
];
