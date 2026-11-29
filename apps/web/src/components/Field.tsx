import type { ReactNode } from 'react';
import { useEffect, useId } from 'react';
import { useModuleFocus } from './moduleFocus';

interface FieldProps {
  label: string;
  hint?: string;
  /** Texto de ajuda com links de termo. Quando existe, substitui o texto simples de hint na tela. */
  hintNode?: ReactNode;
  rows?: number;
  value: string;
  onChange: (val: string) => void;
  /** Mantido por compatibilidade com as telas antigas; o painel Aprofundar não usa mais. */
  onSocraticAi?: () => void;
  placeholder?: string;
}

/**
 * Campo de texto longo: uma pergunta por campo. O rótulo é a pergunta (sempre visível,
 * ligado ao campo por htmlFor), a dica explica como responder. Avisa o painel Aprofundar
 * qual campo está em foco. Linha de leitura limitada a 72 caracteres.
 */
export function Field({ label, hint, hintNode, rows = 4, value, onChange, placeholder }: FieldProps) {
  const id = useId();
  const focus = useModuleFocus();
  const filled = value.trim().length > 0;

  useEffect(() => {
    focus?.registerField(id, { label, filled });
    return () => focus?.unregisterField(id);
  }, [focus, id, label, filled]);

  return (
    <div className="field">
      <div className="field__head">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
      </div>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hintNode ?? hint}
        </p>
      )}
      <div className="field__control">
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            onChange(e.target.value);
            focus?.focusField({ id, label, hint, value: e.target.value });
          }}
          onFocus={() => focus?.focusField({ id, label, hint, value })}
        />
      </div>
      <div className="field__meta" aria-hidden="true">
        <span />
        <span>
          <span className="num">{value.length}</span> caracteres
        </span>
      </div>
    </div>
  );
}
