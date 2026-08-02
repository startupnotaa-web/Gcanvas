import { NumberField } from '../NumberField';
import { ProgressHex } from '../ProgressHex';

export interface SeanEllisData {
  muito: number;
  pouco: number;
  nada: number;
}

interface Props {
  data: SeanEllisData;
  onChange: (data: SeanEllisData) => void;
}

export function SeanEllisTest({ data, onChange }: Props) {
  const total = data.muito + data.pouco + data.nada;
  const score = total > 0 ? (data.muito / total) * 100 : 0;
  
  let color = 'var(--text-3)';
  if (score > 0) {
    if (score >= 40) color = '#00FFB2';
    else color = '#FF4D6D';
  } else {
    color = '#ff4a4a';
  }

  const handleChange = (field: keyof SeanEllisData) => (val: number) => {
    onChange({ ...data, [field]: val });
  };

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <NumberField 
          label="Muito Desapontado" 
          hint="Responderam que ficariam muito desapontados se não pudessem mais usar"
          value={data.muito} 
          onChange={handleChange('muito')} 
        />
        <NumberField 
          label="Um Pouco Desapontado" 
          value={data.pouco} 
          onChange={handleChange('pouco')} 
        />
        <NumberField 
          label="Nada Desapontado" 
          value={data.nada} 
          onChange={handleChange('nada')} 
        />
        {total > 0 && total < 40 && (
          <div style={{ fontSize: '11px', color: '#f5a623', marginTop: '-8px' }}>
            ⚠️ Amostra pequena ({total} respostas). O ideal são pelo menos 40 respostas de usuários ativos.
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', background: 'var(--su)', clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}>
        <ProgressHex progress={score} size={80} color={color} />
        <div style={{ marginTop: '16px', fontSize: '12px', textAlign: 'center', color: 'var(--text-1)' }}>
          Sean Ellis Score<br/>
          <strong style={{ color: 'var(--text-2)' }}>Alvo: &gt; 40%</strong>
        </div>
      </div>
    </div>
  );
}
