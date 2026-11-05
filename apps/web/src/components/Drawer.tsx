import { useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../lib/useFocusTrap';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: 'left' | 'right';
  /** Faixa âmbar no topo: marca conteúdo produzido ou sugerido pela IA. */
  ai?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

/** Gaveta modal: foco preso dentro, Esc e clique no fundo fecham, o foco volta a quem abriu. */
export function Drawer({ open, onClose, title, side = 'right', ai, footer, children }: DrawerProps) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, onClose);
  if (!open) return null;
  return (
    <>
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        className={`drawer drawer--${side} ${ai ? 'drawer--ai' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="drawer__head">
          <h2 className="drawer__title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={`Fechar ${title}`}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer && <div className="drawer__foot">{footer}</div>}
      </div>
    </>
  );
}
