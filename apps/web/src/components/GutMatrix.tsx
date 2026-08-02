import { useState, useEffect } from 'react';
import { Button } from './Button';

export interface RiscoGut {
  id: string;
  risco: string;
  g: number;
  u: number;
  t: number;
}

interface GutMatrixProps {
  value: string; // JSON string of RiscoGut[]
  onChange: (val: string) => void;
  onAutoIdentify?: () => void;
}

export function GutMatrix({ value, onChange, onAutoIdentify }: GutMatrixProps) {
  const [riscos, setRiscos] = useState<RiscoGut[]>([]);

  useEffect(() => {
    try {
      if (value) {
        setRiscos(JSON.parse(value));
      } else {
        setRiscos([]);
      }
    } catch (e) {
      setRiscos([]);
    }
  }, [value]);

  const updateRisco = (id: string, field: keyof RiscoGut, newVal: any) => {
    const updated = riscos.map(r => r.id === id ? { ...r, [field]: newVal } : r);
    onChange(JSON.stringify(updated));
  };

  const addRisco = () => {
    const newRisco: RiscoGut = {
      id: Math.random().toString(36).substring(7),
      risco: '',
      g: 3,
      u: 3,
      t: 3
    };
    onChange(JSON.stringify([...riscos, newRisco]));
  };

  const removeRisco = (id: string) => {
    const updated = riscos.filter(r => r.id !== id);
    onChange(JSON.stringify(updated));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'var(--ac2)'; // Alta gravidade/vermelho
    if (score >= 40) return '#FFB020'; // Médio/amarelo
    return 'var(--ac)'; // Baixo/verde
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '14px', color: 'var(--text-light)', marginBottom: '4px' }}>Matriz de Riscos (GUT)</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>G = Gravidade, U = Urgência, T = Tendência (1 a 5)</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {onAutoIdentify && (
            <Button className="ghost" onClick={onAutoIdentify} style={{ fontSize: '11px', padding: '6px 12px' }}>
              ◈ IA Identificar
            </Button>
          )}
          <Button onClick={addRisco} style={{ fontSize: '11px', padding: '6px 12px' }}>
            + Adicionar Risco
          </Button>
        </div>
      </div>

      {riscos.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', background: 'var(--surface-light)', border: '1px dashed var(--bo)' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Nenhum risco adicionado.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[...riscos].sort((a, b) => (b.g * b.u * b.t) - (a.g * a.u * a.t)).map(r => {
            const score = r.g * r.u * r.t;
            return (
              <div key={r.id} style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto auto auto auto auto',
                gap: '12px',
                alignItems: 'center',
                background: 'var(--surface-light)',
                padding: '12px 16px',
                border: '1px solid var(--bo)',
                clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)'
              }}>
                <input
                  type="text"
                  value={r.risco}
                  onChange={(e) => updateRisco(r.id, 'risco', e.target.value)}
                  placeholder="Descreva o risco..."
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text-1)',
                    fontSize: '13px',
                    width: '100%'
                  }}
                />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>G</span>
                  <select value={r.g} onChange={(e) => updateRisco(r.id, 'g', Number(e.target.value))} style={selectStyle}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>U</span>
                  <select value={r.u} onChange={(e) => updateRisco(r.id, 'u', Number(e.target.value))} style={selectStyle}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>T</span>
                  <select value={r.t} onChange={(e) => updateRisco(r.id, 't', Number(e.target.value))} style={selectStyle}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>

                <div style={{ 
                  background: getScoreColor(score), 
                  color: '#000', 
                  fontWeight: 600, 
                  fontSize: '12px',
                  padding: '4px 8px',
                  minWidth: '40px',
                  textAlign: 'center',
                  clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%)'
                }}>
                  {score}
                </div>

                <button 
                  onClick={() => removeRisco(r.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Remover"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--bo)',
  color: 'var(--text-light)',
  padding: '4px',
  outline: 'none',
  fontSize: '12px'
};
