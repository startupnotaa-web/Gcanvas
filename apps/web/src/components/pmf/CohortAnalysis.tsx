import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

const BENCHMARKS = {
  saas: [
    { day: 'D1', benchmark: 15 },
    { day: 'D7', benchmark: 11 },
    { day: 'D14', benchmark: 10 },
    { day: 'D30', benchmark: 8 },
    { day: 'D60', benchmark: 7 },
    { day: 'D90', benchmark: 6 },
  ],
  consumer: [
    { day: 'D1', benchmark: 25 },
    { day: 'D7', benchmark: 15 },
    { day: 'D14', benchmark: 12 },
    { day: 'D30', benchmark: 10 },
    { day: 'D60', benchmark: 7 },
    { day: 'D90', benchmark: 5 },
  ],
  mobile: [
    { day: 'D1', benchmark: 25 },
    { day: 'D7', benchmark: 12 },
    { day: 'D14', benchmark: 9 },
    { day: 'D30', benchmark: 6 },
    { day: 'D60', benchmark: 4 },
    { day: 'D90', benchmark: 3 },
  ]
};

export function CohortAnalysis({ data, onChange }: Props) {
  const [sector] = useState<keyof typeof BENCHMARKS>('saas');

  const chartData = [
    { day: 'D1', retention: data.d1, benchmark: BENCHMARKS[sector][0].benchmark },
    { day: 'D7', retention: data.d7, benchmark: BENCHMARKS[sector][1].benchmark },
    { day: 'D14', retention: data.d14, benchmark: BENCHMARKS[sector][2].benchmark },
    { day: 'D30', retention: data.d30, benchmark: BENCHMARKS[sector][3].benchmark },
    { day: 'D60', retention: data.d60, benchmark: BENCHMARKS[sector][4].benchmark },
    { day: 'D90', retention: data.d90, benchmark: BENCHMARKS[sector][5].benchmark },
  ];

  const [isEditing, setIsEditing] = useState(false);
  const value = data.d90 || 0;
  const benchmarkRetencao = BENCHMARKS[sector][5].benchmark;

  const isFlattening = data.d60 > 0 && data.d90 > 0 && Math.abs(data.d60 - data.d90) <= 2;
  const isAboveBenchmark = data.d90 >= BENCHMARKS[sector][5].benchmark;

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: isAboveBenchmark ? '#00FFB2' : '#f5a623' }}>
              {value}%
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>
              Taxa de Retenção após 3 meses
            </div>
          </div>
          <div style={{ 
            background: 'var(--bg)', 
            border: '1px solid var(--border-1)', 
            padding: '12px',
            clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)'
          }}>
            <div style={{ fontSize: '14px', color: 'var(--text-1)' }}>Benchmark: {benchmarkRetencao}%</div>
            <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>B2B SaaS Médio</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 24px 24px' }}>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} style={{ width: '100%', fontSize: '12px', background: 'transparent', border: '1px solid var(--border-1)', color: 'var(--text-1)', padding: '8px', cursor: 'pointer' }}>
            Ajustar Valor
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px' }}>
                Sua Retenção M3 (%)
              </label>
              <input 
                type="number" 
                value={value} 
                onChange={(e) => onChange({ ...data, d90: Number(e.target.value) })}
                min={0}
                max={100}
                style={{
                  width: '100%',
                  padding: '8px',
                  background: 'var(--su)',
                  border: '1px solid var(--border-1)',
                  color: 'var(--text-1)',
                  outline: 'none'
                }}
              />
            </div>
            <button onClick={() => setIsEditing(false)} style={{ padding: '8px 16px', background: 'var(--ac)', border: 'none', color: 'white', cursor: 'pointer' }}>Ok</button>
          </div>
        )}
      </div>

      <div style={{ height: 160, padding: '0 16px 16px 0' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
            <XAxis dataKey="day" stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={val => `${val}%`} />
            <Tooltip 
              contentStyle={{ background: 'var(--su)', border: '1px solid var(--border-1)', borderRadius: '0' }}
              itemStyle={{ color: 'var(--text-1)', fontSize: '12px' }}
              labelStyle={{ color: 'var(--text-3)', fontSize: '12px', marginBottom: '4px' }}
            />
            <Line type="monotone" dataKey="benchmark" stroke="var(--text-3)" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Benchmark" />
            <Line type="monotone" dataKey="retention" stroke="#00FFB2" strokeWidth={3} dot={{ fill: '#00FFB2', strokeWidth: 0, r: 4 }} name="Sua Retenção" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', gap: '16px', background: 'var(--su)', padding: '16px', borderLeft: isFlattening && isAboveBenchmark ? '4px solid #00FFB2' : '4px solid #f5a623' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-1)' }}>
            {isFlattening && isAboveBenchmark ? 'Achatamento Saudável' : 'Risco de Churn Linear'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' }}>
            {isFlattening && isAboveBenchmark 
              ? 'Sua curva de retenção está achatando (formando uma base estável de usuários), que é o comportamento esperado para PMF.' 
              : 'Se a curva continuar caindo em linha reta rumo a zero, significa que o produto tem um vazamento crônico (Leaky Bucket).'}
          </div>
        </div>
      </div>
    </div>
  );
}
