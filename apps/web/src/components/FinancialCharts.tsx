import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface FinancialChartsProps {
  receitaMensal: number;
  custosMensais: number;
}

export function FinancialCharts({ receitaMensal, custosMensais }: FinancialChartsProps) {
  // Gera uma projeção simplificada de 12 meses
  const data = Array.from({ length: 12 }).map((_, i) => {
    // Simula um crescimento de 5% ao mês na receita e 2% nos custos
    const monthReceita = receitaMensal * Math.pow(1.05, i);
    const monthCustos = custosMensais * Math.pow(1.02, i);
    
    return {
      mes: `Mês ${i + 1}`,
      Receita: Math.round(monthReceita),
      Custos: Math.round(monthCustos),
      Lucro: Math.round(monthReceita - monthCustos),
    };
  });

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);

  return (
    <div style={{
      background: 'var(--su)',
      border: '1px solid var(--border-1)',
      clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%)',
      padding: '24px',
      marginTop: '32px',
      height: '400px'
    }}>
      <h3 style={{ marginBottom: '24px', fontSize: '14px', color: 'var(--text-1)', fontWeight: 500 }}>
        Projeção de 12 Meses (Estimativa)
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00FFB2" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00FFB2" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorCustos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f5a623" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#f5a623" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
          <XAxis dataKey="mes" stroke="var(--text-3)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
          <YAxis stroke="var(--text-3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$ ${val / 1000}k`} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'var(--su)', border: '1px solid var(--border-1)', borderRadius: '4px' }}
            formatter={(value: number) => [formatCurrency(value), '']}
            labelStyle={{ color: 'var(--text-3)', marginBottom: '8px' }}
          />
          <Area type="monotone" dataKey="Receita" stroke="#00FFB2" fillOpacity={1} fill="url(#colorReceita)" strokeWidth={2} />
          <Area type="monotone" dataKey="Custos" stroke="#f5a623" fillOpacity={1} fill="url(#colorCustos)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
