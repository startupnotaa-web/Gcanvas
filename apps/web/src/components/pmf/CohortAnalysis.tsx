import { useId } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { NumberField } from '../NumberField';

export interface CohortData {
  d1: number;
  d7: number;
  d14: number;
  d30: number;
  d60: number;
  d90: number;
}

interface Props {
  data: CohortData;
  onChange: (data: CohortData) => void;
}

const DIAS: { key: keyof CohortData; label: string }[] = [
  { key: 'd1', label: 'No dia 1' },
  { key: 'd7', label: 'No dia 7' },
  { key: 'd14', label: 'No dia 14' },
  { key: 'd30', label: 'No dia 30' },
  { key: 'd60', label: 'No dia 60' },
  { key: 'd90', label: 'No dia 90' },
];

/**
 * Retenção por coorte: de quem começou a usar, que % ainda usa depois de 1, 7, 14, 30, 60 e 90 dias.
 * Só mostra a SUA curva. A versão antiga comparava com "benchmarks" de SaaS sem fonte; foram removidos.
 */
export function CohortAnalysis({ data, onChange }: Props) {
  const tabela = useId();
  const chartData = DIAS.map((d) => ({ dia: d.label.replace('No dia ', 'D'), retencao: data[d.key] }));
  const temCurva = DIAS.some((d) => data[d.key] > 0);
  const estabiliza = data.d60 > 0 && data.d90 > 0 && Math.abs(data.d60 - data.d90) <= 2;
  const tick = { fontFamily: 'var(--font-num)', fontSize: 12, fill: 'var(--ink-2)' };

  return (
    <div className="pmf-block pmf-block--col">
      <p className="muted">
        Quantos % das pessoas que começaram a usar o produto ainda usam depois de cada prazo?
      </p>
      <div className="grid-2">
        {DIAS.map((d) => (
          <NumberField
            key={d.key}
            label={`Quantos % ainda usam ${d.label.toLowerCase()}?`}
            suffix="%"
            value={data[d.key]}
            onChange={(v) => onChange({ ...data, [d.key]: Math.max(0, Math.min(100, v)) })}
          />
        ))}
      </div>

      {temCurva ? (
      <div className="chart" role="img" aria-label="Gráfico de linha da retenção em 1, 7, 14, 30, 60 e 90 dias. Os valores estão nos campos acima.">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--rule)" vertical={false} />
            <XAxis dataKey="dia" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--ink-3)' }} />
            <YAxis tick={tick} tickLine={false} axisLine={false} domain={[0, 100]} width={44} tickFormatter={(v: number) => `${v}%`} />
            <Tooltip
              contentStyle={{ background: 'var(--paper)', border: '1px solid var(--ink)', borderRadius: 0 }}
              formatter={(v: number) => [`${v}%`, 'Retenção']}
            />
            <Line type="monotone" dataKey="retencao" stroke="var(--ink)" strokeWidth={3} dot={{ r: 4, fill: 'var(--ink)', stroke: 'var(--ink)' }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      ) : (
        <p className="muted">Preencha pelo menos um prazo para ver a curva de retenção.</p>
      )}

      {data.d90 > 0 && (
        <p id={tabela}>
          <strong>Leitura da curva: </strong>
          {estabiliza
            ? 'entre o dia 60 e o dia 90 a retenção quase não cai. Isso costuma indicar uma base de usuários que fica.'
            : 'a retenção ainda muda entre o dia 60 e o dia 90. Se ela continuar caindo sem parar, o produto perde usuários o tempo todo.'}
        </p>
      )}
    </div>
  );
}
