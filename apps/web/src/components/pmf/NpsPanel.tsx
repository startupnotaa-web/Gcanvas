import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { NumberField } from '../NumberField';

export interface NpsData {
  promotores: number;
  neutros: number;
  detratores: number;
}

interface Props {
  data: NpsData;
  onChange: (data: NpsData) => void;
}

export function NpsPanel({ data, onChange }: Props) {
  const total = data.promotores + data.neutros + data.detratores;
  
  const pctPromotores = total > 0 ? (data.promotores / total) * 100 : 0;
  const pctDetratores = total > 0 ? (data.detratores / total) * 100 : 0;
  
  const nps = Math.round(pctPromotores - pctDetratores);
  
  let color = 'var(--text-3)';
  if (nps > 0) {
    if (nps >= 50) color = '#00FFB2'; // Excelente
    else color = 'var(--text-1)'; // Bom
  } else {
    color = '#FF4D6D'; // Ruim
  }

  const chartData = [
    { name: 'Promotores', value: data.promotores, color: '#00FFB2' },
    { name: 'Neutros', value: data.neutros, color: 'var(--text-3)' },
    { name: 'Detratores', value: data.detratores, color: '#ff4a4a' }
  ];

  const handleChange = (field: keyof NpsData) => (val: number) => {
    onChange({ ...data, [field]: val });
  };

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <NumberField 
          label="Promotores (9-10)" 
          hint="Divulgam a marca boca-a-boca"
          value={data.promotores} 
          onChange={handleChange('promotores')} 
        />
        <NumberField 
          label="Neutros (7-8)" 
          value={data.neutros} 
          onChange={handleChange('neutros')} 
        />
        <NumberField 
          label="Detratores (0-6)" 
          hint="Falam mal da marca"
          value={data.detratores} 
          onChange={handleChange('detratores')} 
        />
      </div>
      
      <div style={{ position: 'relative', width: '160px', height: '160px', flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total > 0 ? chartData : [{ value: 1, color: 'var(--surface)' }]}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {(total > 0 ? chartData : [{ value: 1, color: 'var(--surface)' }]).map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ 
          position: 'absolute', 
          top: 0, left: 0, right: 0, bottom: 0, 
          display: 'flex', flexDirection: 'column', 
          alignItems: 'center', justifyContent: 'center' 
        }}>
          <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>NPS</span>
          <span style={{ fontSize: '28px', fontWeight: 'bold', color, lineHeight: 1 }}>{total > 0 ? nps : '-'}</span>
        </div>
      </div>
    </div>
  );
}
