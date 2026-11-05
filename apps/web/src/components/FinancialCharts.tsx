import { useId, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Badge } from './Badge';

interface FinancialChartsProps {
  receitaMensal: number;
  custosMensais: number;
}

const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const MESES = 12;

/** Lê um percentual digitado (aceita vírgula). Vazio ou inválido vira 0. */
const lePct = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/**
 * Simulação de 12 meses a partir dos valores informados no módulo. O crescimento mensal é escolhido
 * por quem usa (começa em 0%, linhas retas): o painel não embute nenhuma premissa de mercado.
 * Receita: linha cheia · Custos: tracejada, para distinguir sem depender de cor.
 * Os mesmos valores ficam em tabela, para leitores de tela e para quem prefere números.
 */
export function FinancialCharts({ receitaMensal, custosMensais }: FinancialChartsProps) {
  const [crescReceita, setCrescReceita] = useState('0');
  const [crescCustos, setCrescCustos] = useState('0');
  const idR = useId();
  const idC = useId();

  const gr = lePct(crescReceita) / 100;
  const gc = lePct(crescCustos) / 100;
  const data = Array.from({ length: MESES }, (_, i) => ({
    mes: String(i + 1),
    Receita: Math.round(receitaMensal * Math.pow(1 + gr, i)),
    Custos: Math.round(custosMensais * Math.pow(1 + gc, i)),
  }));

  const informado = receitaMensal > 0 || custosMensais > 0;
  const tick = { fontFamily: 'var(--font-num)', fontSize: 12, fill: 'var(--ink-2)' };

  return (
    <section className="module__section" aria-labelledby="fin-proj">
      <div className="module__section-head">
        <h2 id="fin-proj">Simulação dos próximos 12 meses</h2>
        <Badge variant="info">Simulação</Badge>
      </div>
      <p className="muted">
        Parte da receita e dos custos mensais que você informou e aplica o crescimento por mês que você escolher abaixo.
        Com 0%, as linhas ficam retas. Não é uma previsão.
      </p>

      <div className="grid-2">
        <div className="ff">
          <label className="ff__label" htmlFor={idR}>Quanto a receita cresce por mês (%)?</label>
          <input id={idR} inputMode="decimal" className="num" value={crescReceita} onChange={(e) => setCrescReceita(e.target.value)} />
        </div>
        <div className="ff">
          <label className="ff__label" htmlFor={idC}>Quanto os custos crescem por mês (%)?</label>
          <input id={idC} inputMode="decimal" className="num" value={crescCustos} onChange={(e) => setCrescCustos(e.target.value)} />
        </div>
      </div>

      {!informado ? (
        <p className="muted">Preencha a receita e os custos acima para ver a simulação.</p>
      ) : (
        <>
          <div className="chart" role="img" aria-label={`Gráfico de linhas: receita e custos dos próximos ${MESES} meses. Os valores estão na tabela abaixo.`}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--rule)" vertical={false} />
                <XAxis dataKey="mes" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--ink-3)' }} interval={0} label={{ value: 'Meses a partir de hoje', position: 'insideBottom', offset: -2, style: { fontFamily: 'var(--font-sans)', fontSize: 13, fill: 'var(--ink-2)' } }} height={44} />
                <YAxis tick={tick} tickLine={false} axisLine={false} width={72} tickFormatter={(v: number) => brl0.format(v)} />
                <Tooltip
                  contentStyle={{ background: 'var(--paper)', border: '1px solid var(--ink)', borderRadius: 0, fontFamily: 'var(--font-sans)' }}
                  labelStyle={{ color: 'var(--ink)', fontWeight: 600 }}
                  labelFormatter={(l) => `Mês ${l}`}
                  formatter={(v: number) => brl0.format(v)}
                />
                <Line type="monotone" dataKey="Receita" stroke="var(--ink)" strokeWidth={3} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="Custos" stroke="var(--ink-2)" strokeWidth={3} strokeDasharray="8 5" dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="legend" aria-hidden="true">
            <li><span className="legend__line" /> Receita</li>
            <li><span className="legend__line legend__line--dash" /> Custos</li>
          </ul>

          <details className="data-table">
            <summary>Ver os valores em tabela</summary>
            <table>
              <caption className="sr-only">Receita e custos previstos por mês</caption>
              <thead>
                <tr><th scope="col">Mês</th><th scope="col">Receita</th><th scope="col">Custos</th></tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.mes}>
                    <th scope="row">Mês {d.mes}</th>
                    <td className="num">{brl0.format(d.Receita)}</td>
                    <td className="num">{brl0.format(d.Custos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
