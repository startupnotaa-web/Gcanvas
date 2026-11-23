import { useId } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { AlertTriangle, XCircle } from 'lucide-react';
import type { CenarioId, ModeloFinanceiro, ResultadoFinanceiro } from '@gcanvas/shared';
import { Num, brl, fmtBrl, fmtNum } from './campos';

const NOMES: Record<CenarioId, string> = { pessimista: 'Pessimista', base: 'Base', otimista: 'Otimista' };
const ORDEM: CenarioId[] = ['pessimista', 'base', 'otimista'];

interface Props {
  modelo: ModeloFinanceiro;
  resultado: ResultadoFinanceiro;
  mudar: (parcial: Partial<ModeloFinanceiro>) => void;
}

export function Resultado({ modelo, resultado, mudar }: Props) {
  const s = resultado.cenarios.base.saude;
  const idKpi = useId();
  const idCen = useId();
  const idAl = useId();
  const tick = { fontFamily: 'var(--font-num)', fontSize: 12, fill: 'var(--ink-2)' };

  const dados = resultado.cenarios.base.meses.map((m, i) => ({
    mes: m.mes,
    Pessimista: Math.round(resultado.cenarios.pessimista.meses[i].caixa),
    Base: Math.round(m.caixa),
    Otimista: Math.round(resultado.cenarios.otimista.meses[i].caixa),
  }));

  const runway = s.runwaySimples === null ? 'Não queima caixa' : `${fmtNum(s.runwaySimples)} meses`;

  return (
    <>
      <section className="module__section" aria-labelledby={idKpi}>
        <h2 id={idKpi}>Saúde financeira no cenário base</h2>
        <div className="kpis fin-kpis">
          <div className="kpi">
            <span className="kpi__label">Burn rate (queima por mês, 3 primeiros meses)</span>
            <span className="kpi__value">{s.burnRate > 0 ? fmtBrl(s.burnRate) : 'R$ 0'}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Burn bruto (tudo o que sai do caixa por mês, 3 primeiros meses)</span>
            <span className="kpi__value">{fmtBrl(s.burnBruto)}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Runway (meses que o capital inicial cobre)</span>
            <span className="kpi__value">{runway}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Caixa fica negativo</span>
            <span className={`kpi__value ${s.mesCaixaNegativo !== null ? 'kpi__value--neg' : ''}`}>
              {s.mesCaixaNegativo === null ? 'Não, em 5 anos' : `No mês ${s.mesCaixaNegativo}`}
            </span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Quanto dinheiro o negócio precisa (pior momento, sem captações)</span>
            <span className="kpi__value">{fmtBrl(s.necessidadeCapital)}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Receita mensal para empatar (ponto de equilíbrio)</span>
            <span className="kpi__value">{s.receitaEquilibrio === null ? '—' : fmtBrl(s.receitaEquilibrio)}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Primeiro mês com operação no azul (EBITDA ≥ 0)</span>
            <span className="kpi__value">{s.mesEquilibrioOperacional === null ? 'Não, em 5 anos' : `Mês ${s.mesEquilibrioOperacional}`}</span>
          </div>
          <div className="kpi">
            <span className="kpi__label">Ciclo de caixa (prazo de recebimento − prazo de pagamento)</span>
            <span className="kpi__value">{`${fmtNum(s.cicloCaixaDias)} dias`}</span>
          </div>
        </div>
        {s.receitaEquilibrio === null && resultado.cenarios.base.meses.some((m) => m.receitaBruta > 0) && (
          <p className="muted">Sem ponto de equilíbrio: depois de impostos e custos variáveis, cada venda não sobra dinheiro para pagar os custos fixos.</p>
        )}
      </section>

      {resultado.alertas.length > 0 && (
        <section className="module__section" aria-labelledby={idAl}>
          <h2 id={idAl}>Pontos de atenção</h2>
          <ul className="fin-alertas">
            {resultado.alertas.map((a) => (
              <li key={a.texto} className={`fin-alerta fin-alerta--${a.nivel}`}>
                {a.nivel === 'critico' ? <XCircle size={18} aria-hidden="true" /> : <AlertTriangle size={18} aria-hidden="true" />}
                <span><span className="sr-only">{a.nivel === 'critico' ? 'Crítico: ' : 'Atenção: '}</span>{a.texto}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="module__section" aria-labelledby={idCen}>
        <h2 id={idCen}>Cenários</h2>
        <p className="muted">
          O pessimista e o otimista mudam o volume de vendas e o ritmo de crescimento em relação à base. Os fatores abaixo são
          premissas suas: 1 = igual à base.
        </p>
        <div className="fin-table-wrap">
          <table className="fin-table">
            <thead>
              <tr>
                <th scope="col">Cenário</th>
                <th scope="col">Fator de volume</th>
                <th scope="col">Fator de crescimento</th>
                <th scope="col">Receita no ano 1</th>
                <th scope="col">Lucro no ano 1</th>
                <th scope="col">Caixa no fim do ano 5</th>
                <th scope="col">Caixa negativo</th>
              </tr>
            </thead>
            <tbody>
              {ORDEM.map((id) => {
                const r = resultado.cenarios[id];
                const f = modelo.cenarios[id];
                const fixo = id === 'base';
                return (
                  <tr key={id}>
                    <th scope="row">{NOMES[id]}</th>
                    <td>
                      {fixo ? '1' : (
                        <Num label={`Fator de volume do cenário ${NOMES[id]}`} value={f.volume} onChange={(volume) => mudar({ cenarios: { ...modelo.cenarios, [id]: { ...f, volume } } })} />
                      )}
                    </td>
                    <td>
                      {fixo ? '1' : (
                        <Num label={`Fator de crescimento do cenário ${NOMES[id]}`} value={f.crescimento} onChange={(crescimento) => mudar({ cenarios: { ...modelo.cenarios, [id]: { ...f, crescimento } } })} />
                      )}
                    </td>
                    <td className="num">{fmtBrl(r.anos[0].receitaBruta)}</td>
                    <td className="num">{fmtBrl(r.anos[0].lucroLiquido)}</td>
                    <td className="num">{fmtBrl(r.anos[4].caixa)}</td>
                    <td>{r.saude.mesCaixaNegativo === null ? 'Não' : `Mês ${r.saude.mesCaixaNegativo}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h3 className="fin-h3">Caixa projetado nos três cenários (60 meses)</h3>
        <div className="chart" role="img" aria-label="Gráfico de linhas do caixa projetado nos cenários pessimista, base e otimista ao longo de 60 meses. Os valores anuais estão na tabela de cenários e no fluxo de caixa.">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dados} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid stroke="var(--rule)" vertical={false} />
              <XAxis dataKey="mes" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--ink-3)' }} ticks={[1, 12, 24, 36, 48, 60]} height={44}
                label={{ value: 'Mês', position: 'insideBottom', offset: -2, style: { fontFamily: 'var(--font-sans)', fontSize: 13, fill: 'var(--ink-2)' } }} />
              <YAxis tick={tick} tickLine={false} axisLine={false} width={84} tickFormatter={(v: number) => brl.format(v)} />
              <ReferenceLine y={0} stroke="var(--ink-3)" />
              <Tooltip
                contentStyle={{ background: 'var(--paper)', border: '1px solid var(--ink)', borderRadius: 0, fontFamily: 'var(--font-sans)' }}
                labelFormatter={(l) => `Mês ${l}`}
                formatter={(v: number) => brl.format(v)}
              />
              <Line type="monotone" dataKey="Otimista" stroke="var(--ink-2)" strokeWidth={2} strokeDasharray="2 4" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="Base" stroke="var(--ink)" strokeWidth={3} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="Pessimista" stroke="var(--ink-2)" strokeWidth={2} strokeDasharray="8 5" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ul className="legend" aria-hidden="true">
          <li><span className="legend__line" /> Base</li>
          <li><span className="legend__line legend__line--dash" /> Pessimista</li>
          <li><span className="legend__line legend__line--dot" /> Otimista</li>
        </ul>
      </section>
    </>
  );
}
