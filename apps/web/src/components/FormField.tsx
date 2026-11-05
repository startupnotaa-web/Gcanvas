import { useId, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Recebe os atributos de acessibilidade para colocar no input/select/textarea. */
  children: (a: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode;
}

/** Rótulo sempre visível, dica e erro ligados ao controle. Sem placeholder como rótulo. */
export function FormField({ label, hint, error, children }: FormFieldProps) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ff">
      <label className="ff__label" htmlFor={id}>{label}</label>
      {hint && <p className="ff__hint" id={`${id}-hint`}>{hint}</p>}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && (
        <p className="ff__error" id={`${id}-err`}>
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
