import { useEffect, useId, useState } from 'react';
import { useModuleFocus } from './moduleFocus';

interface NumberFieldProps {
  label: string;
  hint?: string;
  value: number;
  onChange: (val: number) => void;
  /** Mantido por compatibilidade: a pergunta da IA ainda não existe (ver painel Aprofundar). */
  onSocraticAi?: () => void;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
}

const fmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Campo numérico: valor em Plex Mono, alinhado à direita, formatado em pt-BR ao sair do campo. */
export function NumberField({ label, hint, value, onChange, prefix, suffix, disabled }: NumberFieldProps) {
  const id = useId();
  const focus = useModuleFocus();
  const [isFocused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const filled = typeof value === 'number' && !isNaN(value) && value !== 0;

  useEffect(() => {
    focus?.registerField(id, { label, filled });
    return () => focus?.unregisterField(id);
  }, [focus, id, label, filled]);

  // Atualiza o texto exibido quando o valor externo muda e o campo não está em edição.
  useEffect(() => {
    if (isFocused) return;
    if (value === null || value === undefined || isNaN(value)) {
      setDisplayValue('');
      return;
    }
    setDisplayValue(fmt.format(value));
  }, [value, isFocused]);

  const handleBlur = () => {
    setIsFocused(false);
    // Mantém só dígitos, vírgula e sinal; troca a vírgula decimal por ponto.
    const parsed = parseFloat(displayValue.replace(/[^\d,-]/g, '').replace(',', '.'));
    onChange(isNaN(parsed) ? 0 : parsed);
  };

  const cls = ['field', 'field--number', prefix ? 'field--has-pre' : '', suffix ? 'field--has-post' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls}>
      <div className="field__head">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
      </div>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      <div className="field__control">
        {prefix && <span className="field__affix field__affix--pre" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={displayValue}
          disabled={disabled}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => setDisplayValue(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            focus?.focusField({ id, label, hint, value: displayValue });
          }}
          onBlur={handleBlur}
        />
        {suffix && <span className="field__affix field__affix--post" aria-hidden="true">{suffix}</span>}
      </div>
    </div>
  );
}
