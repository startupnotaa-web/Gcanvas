import { useId, useRef } from 'react';
import { Button } from './Button';
import { useFocusTrap } from '../lib/useFocusTrap';

interface ConfirmDialogProps {
  open: boolean;
  /** Ação + objeto: "Excluir o projeto Marmitas RU?" */
  title: string;
  /** Consequência: "Os módulos preenchidos serão apagados." */
  text: string;
  /** Botões com a ação, nunca "OK": "Excluir projeto" / "Manter". */
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmação modal. O foco inicial vai para o botão seguro (cancelar). */
export function ConfirmDialog({ open, title, text, confirmLabel, cancelLabel, danger, busy, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const textId = useId();
  useFocusTrap(ref, open, onCancel, cancelRef);
  if (!open) return null;
  return (
    <div className="dialog-scrim" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div ref={ref} className="dialog" data-danger={danger || undefined} role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={textId}>
        <h2 className="dialog__title" id={titleId}>{title}</h2>
        <p className="dialog__text" id={textId}>{text}</p>
        <div className="dialog__actions">
          <Button ref={cancelRef} onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
