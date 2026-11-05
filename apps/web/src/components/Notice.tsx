import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type Kind = 'error' | 'warn' | 'ok' | 'info';

const ICON = { error: XCircle, warn: AlertTriangle, ok: CheckCircle2, info: Info } as const;

interface NoticeProps {
  kind?: Kind;
  /** O que aconteceu. */
  title: string;
  /** Como resolver. */
  children?: ReactNode;
  /** Ação ("Tentar de novo"). */
  action?: ReactNode;
}

/** Aviso de página: ícone + texto (nunca só cor). Erro = o que aconteceu + como resolver. */
export function Notice({ kind = 'error', title, children, action }: NoticeProps) {
  const Icon = ICON[kind];
  return (
    <div className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon size={20} aria-hidden="true" />
      <div className="notice__body">
        <p className="notice__title">{title}</p>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  );
}
