import { useState } from 'react';
import { Button } from './Button';

interface FieldProps {
  label: string;
  hint?: string;
  rows?: number;
  value: string;
  onChange: (val: string) => void;
  onSocraticAi?: () => void;
  placeholder?: string;
}

export function Field({
  label,
  hint,
  rows = 3,
  value,
  onChange,
  onSocraticAi,
  placeholder
}: FieldProps) {
  const [isFocused, setIsFocused] = useState(false);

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
          >
            ◈ IA
          </Button>
        )}
      </div>
      <div style={{ position: 'relative' }}>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          rows={rows}
          placeholder={placeholder}
          style={{
            width: '100%',
            resize: 'vertical',
            borderColor: isFocused ? 'var(--border-3)' : 'var(--border-1)',
          }}
        />
        <div style={{
          position: 'absolute',
          bottom: '8px',
          right: '8px',
          fontSize: '10px',
          color: 'var(--text-3)'
        }}>
          {value.length} car.
        </div>
      </div>
    </div>
  );
}
