import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Info, Trash2, XCircle, X } from 'lucide-react';
import { Button } from './Button';

type Kind = 'ok' | 'removed' | 'error' | 'info';

interface ToastItem {
  id: number;
  kind: Kind;
  text: string;
  action?: { label: string; onClick: () => void };
}

interface ToastApi {
  /** O aviso repete o nome da ação: botão "Gerar pitch" → aviso "Pitch gerado". */
  show: (t: { kind?: Kind; text: string; action?: ToastItem['action'] }) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => undefined });
export const useToast = () => useContext(ToastContext);

const ICON = { ok: CheckCircle2, removed: Trash2, error: XCircle, info: Info } as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);

  const show = useCallback<ToastApi['show']>(
    ({ kind = 'ok', text, action }) => {
      const id = next.current++;
      setItems((l) => [...l.slice(-2), { id, kind, text, action }]);
      // Erros e avisos com ação ficam mais tempo; o botão de fechar existe sempre.
      window.setTimeout(() => dismiss(id), kind === 'error' || action ? 10000 : 5000);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toasts" role="region" aria-label="Avisos">
        {items.map((t) => {
          const Icon = ICON[t.kind];
          return (
            <div key={t.id} className={`toast toast--${t.kind}`} role={t.kind === 'error' ? 'alert' : 'status'}>
              <span className="toast__icon"><Icon size={20} aria-hidden="true" /></span>
              <p className="toast__text">{t.text}</p>
              {t.action && (
                <Button size="sm" onClick={() => { t.action!.onClick(); dismiss(t.id); }}>{t.action.label}</Button>
              )}
              <button type="button" className="icon-btn" onClick={() => dismiss(t.id)} aria-label="Fechar aviso">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
