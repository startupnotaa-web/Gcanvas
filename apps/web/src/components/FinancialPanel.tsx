import { TrendingDown, TrendingUp } from 'lucide-react';

interface FinancialPanelProps {
  receitaMensal: number;
  custosMensais: number;
  investimentoInicial: number;
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/**
 * Resumo calculado só com os três valores informados: lucro mensal = receita − custos;
 * margem = lucro ÷ receita; prazo de retorno = investimento ÷ lucro mensal.
 * O estado (lucro ou prejuízo) vai em texto e ícone, não só em cor.
 */
export function FinancialPanel({ receitaMensal, custosMensais, investimentoInicial }: FinancialPanelProps) {
  const lucro = receitaMensal - custosMensais;
  const margem = receitaMensal > 0 ? (lucro / receitaMensal) * 100 : null;
  const retorno = lucro > 0 && investimentoInicial > 0 ? investimentoInicial / lucro : null;
  const informado = receitaMensal > 0 || custosMensais > 0;

  return (
    <section className="module__section" aria-labelledby="fin-resumo">
      <h2 id="fin-resumo">Resumo com os seus números</h2>
      {!informado ? (
        <p className="muted">Preencha a receita e os custos para ver o lucro mensal, a margem e o prazo de retorno.</p>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi">
              <span className="kpi__label">
                {lucro >= 0 ? (
                  <><TrendingUp size={14} aria-hidden="true" /> Lucro por mês</>
                ) : (
                  <><TrendingDown size={14} aria-hidden="true" /> Prejuízo por mês</>
                )}
              </span>
              <span className={`kpi__value ${lucro < 0 ? 'kpi__value--neg' : ''}`}>{brl.format(lucro)}</span>
            </div>
            <div className="kpi">
              <span className="kpi__label">Margem de lucro</span>
              <span className="kpi__value">{margem === null ? '—' : `${num.format(margem)}%`}</span>
            </div>
            <div className="kpi">
              <span className="kpi__label">Prazo para recuperar o investimento</span>
              <span className="kpi__value">{retorno === null ? '—' : `${num.format(retorno)} meses`}</span>
            </div>
          </div>
          {retorno === null && (
            <p className="muted">
              {lucro <= 0
                ? 'Sem lucro mensal não dá para calcular o prazo de retorno.'
                : 'Informe o investimento inicial para calcular o prazo de retorno.'}
            </p>
          )}
        </>
      )}
    </section>
  );
}
