import { useState, useEffect } from 'react';
import { Button } from './Button';

interface NumberFieldProps {
  label: string;
  hint?: string;
  value: number;
  onChange: (val: number) => void;
  onSocraticAi?: () => void;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
}

export function NumberField({
  label,
  hint,
  value,
  onChange,
  onSocraticAi,
  prefix,
  suffix,
  disabled
}: NumberFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState('');

  // Atualizar o valor de exibição sempre que o valor externo mudar ou perder o foco
  useEffect(() => {
    if (!isFocused) {
      if (value === null || value === undefined || isNaN(value)) {
        setDisplayValue('');
        return;
      }
      // formata com Intl
      const formatted = new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
      setDisplayValue(formatted);
    }
  }, [value, isFocused]);

  const handleBlur = () => {
    setIsFocused(false);
    // Tenta parsear o displayValue
    // Remove tudo que não for dígito, vírgula ou sinal de menos
    let cleanVal = displayValue.replace(/[^\d,\-]/g, '');
    // Troca vírgula por ponto
    cleanVal = cleanVal.replace(',', '.');
    const parsed = parseFloat(cleanVal);
    
    if (!isNaN(parsed)) {
      onChange(parsed);
    } else {
      onChange(0);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDisplayValue(e.target.value);
  };

  return (
    <div className="form-group" style={{ position: 'relative', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
        <div>
          <label className="form-label" style={{ marginBottom: hint ? '2px' : '6px' }}>{label}</label>
          {hint && <div style={{ fontSize: '10px', color: 'var(--text-3)', marginBottom: '6px', maxWidth: '80%' }}>{hint}</div>}
        </div>
        {onSocraticAi && (
          <Button 
            variant="ghost" 
            style={{ padding: '4px 8px', fontSize: '9px', display: 'flex', alignItems: 'center', gap: '4px', borderColor: 'var(--border-2)', color: 'var(--gold)' }}
            onClick={onSocraticAi}
            disabled={disabled}
          >
            ◈ IA
          </Button>
        )}
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'var(--su)', border: `1px solid ${isFocused ? 'var(--border-3)' : 'var(--border-1)'}`, clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)', opacity: disabled ? 0.5 : 1 }}>
        {prefix && <span style={{ paddingLeft: '12px', color: 'var(--text-3)', fontSize: '14px' }}>{prefix}</span>}
        <input
          type="text"
          value={displayValue}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          disabled={disabled}
          style={{
            width: '100%',
            border: 'none',
            background: 'transparent',
            padding: '12px',
            outline: 'none',
            color: 'var(--text-1)',
            fontSize: '14px',
            textAlign: 'right'
          }}
        />
        {suffix && <span style={{ paddingRight: '12px', color: 'var(--text-3)', fontSize: '14px' }}>{suffix}</span>}
      </div>
    </div>
  );
}
