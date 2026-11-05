import { useState, useRef, useEffect } from 'react';
import { Button } from './Button';

interface FieldProps {
  label: string;
  hint?: string;
  example?: string;
  deepen?: string;
  rows?: number;
  value: string;
  onChange: (val: string) => void;
  onSocraticAi?: () => void;
  placeholder?: string;
  isPending?: boolean;
  onMarkPending?: () => void;
}

export function Field({
  label,
  hint,
  example,
  deepen,
  rows = 3,
  value,
  onChange,
  onSocraticAi,
  placeholder,
  isPending,
  onMarkPending
}: FieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [showDeepen, setShowDeepen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  }, [value]);

  return (
    <div className="form-group" style={{ position: 'relative', marginBottom: '28px' }}>
      <div style={{ marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <label style={{ 
            fontSize: '16px', 
            fontWeight: 400, 
            color: 'var(--text-1)', 
            marginBottom: '4px',
            display: 'block'
          }}>
            {label}
          </label>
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
        {hint && <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: '1.4' }}>{hint}</div>}
      </div>

      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          rows={rows}
          placeholder={placeholder}
          style={{
            width: '100%',
            minHeight: '80px',
            resize: 'none',
            overflow: 'hidden',
            borderColor: isFocused ? 'var(--border-3)' : (isPending && !value ? 'var(--warning-border, #f5a62380)' : 'var(--border-1)'),
            backgroundColor: isPending && !value ? 'var(--warning-bg, rgba(245, 166, 35, 0.05))' : 'var(--surface-1)',
            paddingBottom: '24px' // Espaço para os botões e contador
          }}
        />
        
        <div style={{
          position: 'absolute',
          bottom: '8px',
          left: '8px',
          display: 'flex',
          gap: '8px'
        }}>
          {onMarkPending && !value && (
            <button 
              onClick={onMarkPending}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '10px',
                color: isPending ? 'var(--warning-text, #f5a623)' : 'var(--text-3)',
                cursor: 'pointer',
                padding: '2px 4px',
                borderRadius: '4px',
                transition: 'background 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.background = 'var(--surface-2)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              {isPending ? '⏳ Pendente' : 'Ainda não sei'}
            </button>
          )}
          {example && (
             <button 
               onClick={() => setShowExample(!showExample)}
               style={{
                 background: 'transparent',
                 border: 'none',
                 fontSize: '10px',
                 color: showExample ? 'var(--accent, #00FFB2)' : 'var(--text-3)',
                 cursor: 'pointer',
                 padding: '2px 4px',
                 borderRadius: '4px',
                 transition: 'background 0.2s',
               }}
               onMouseOver={e => e.currentTarget.style.background = 'var(--surface-2)'}
               onMouseOut={e => e.currentTarget.style.background = 'transparent'}
             >
               Ver exemplo
             </button>
          )}
          {deepen && (
             <button 
               onClick={() => setShowDeepen(!showDeepen)}
               style={{
                 background: 'transparent',
                 border: 'none',
                 fontSize: '10px',
                 color: showDeepen ? 'var(--accent2, #FF4D6D)' : 'var(--text-3)',
                 cursor: 'pointer',
                 padding: '2px 4px',
                 borderRadius: '4px',
                 transition: 'background 0.2s',
               }}
               onMouseOver={e => e.currentTarget.style.background = 'var(--surface-2)'}
               onMouseOut={e => e.currentTarget.style.background = 'transparent'}
             >
               Aprofundar
             </button>
          )}
        </div>
        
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

      {showExample && example && (
        <div style={{
          marginTop: '8px',
          padding: '12px',
          backgroundColor: 'rgba(0, 255, 178, 0.05)',
          borderLeft: '2px solid var(--accent, #00FFB2)',
          borderRadius: '0 4px 4px 0',
          fontSize: '13px',
          color: 'var(--text-2)',
          fontStyle: 'italic'
        }}>
          <strong>Exemplo:</strong> {example}
        </div>
      )}

      {showDeepen && deepen && (
        <div style={{
          marginTop: '8px',
          padding: '12px',
          backgroundColor: 'rgba(255, 77, 109, 0.05)',
          borderLeft: '2px solid var(--accent2, #FF4D6D)',
          borderRadius: '0 4px 4px 0',
          fontSize: '13px',
          color: 'var(--text-2)'
        }}>
          <strong>Aprofundar:</strong> {deepen}
        </div>
      )}
    </div>
  );
}
