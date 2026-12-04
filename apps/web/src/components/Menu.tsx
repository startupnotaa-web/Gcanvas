import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface MenuProps {
  /** Texto do botão. */
  label: ReactNode;
  /** Descrição para leitores de tela quando o rótulo visual é curto. */
  ariaLabel?: string;
  /** Alinha a lista à direita do botão. */
  end?: boolean;
  triggerClassName?: string;
  iconOnly?: boolean;
 nick
 nick
  onOpen?: () => void;

 main

  onOpen?: () => void;
 main
  /** Recebe `close` para fechar ao escolher uma opção. */
  children: (close: () => void) => ReactNode;
}

/** Menu em padrão de divulgação: botão + lista de links/botões. Esc e clique fora fecham; o foco volta ao botão. */
 nick
 nick
export function Menu({ label, ariaLabel, end, triggerClassName = '', iconOnly, onOpen, children }: MenuProps) {

export function Menu({ label, ariaLabel, end, triggerClassName = '', iconOnly, children }: MenuProps) {
 main


export function Menu({ label, ariaLabel, end, triggerClassName = '', iconOnly, onOpen, children }: MenuProps) {

 main
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`menu ${end ? 'menu--end' : ''}`} ref={root}>
      <button
        ref={trigger}
        type="button"
        className={`menu__trigger ${triggerClassName}`.trim()}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
      >
        <span className="menu__label">{label}</span>
        {!iconOnly && <ChevronDown size={16} aria-hidden="true" />}
      </button>
      {open && (
        <ul className="menu__list" id={listId}>
          {children(() => setOpen(false))}
        </ul>
      )}
    </div>
  );
}
