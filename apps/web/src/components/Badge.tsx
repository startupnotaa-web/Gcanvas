import React from 'react';
import { Check, CircleDashed, CircleDot, AlertTriangle, XCircle, Info } from 'lucide-react';

export type BadgeVariant = 'neutral' | 'ok' | 'warn' | 'error' | 'info' | 'demo' | 'soon';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  title?: string;
}

const ICONS: Partial<Record<BadgeVariant, React.ReactNode>> = {
  ok: <Check size={12} aria-hidden="true" />,
  warn: <AlertTriangle size={12} aria-hidden="true" />,
  error: <XCircle size={12} aria-hidden="true" />,
  info: <Info size={12} aria-hidden="true" />,
};

/**
 * Selo de estado. Sempre com texto (e ícone nos estados): nunca só cor.
 * - demo: "Demonstração", funciona como protótipo e o resultado é de exemplo.
 * - soon: "em breve", a funcionalidade ainda não existe.
 */
export function Badge({ variant = 'neutral', children, title }: BadgeProps) {
  return (
    <span className={`badge badge--${variant}`} title={title}>
      {ICONS[variant]}
      {children}
    </span>
  );
}

export type ModuleStatus = 'vazio' | 'andamento' | 'concluido';

export function statusFromPct(pct: number): ModuleStatus {
  if (pct >= 100) return 'concluido';
  if (pct > 0) return 'andamento';
  return 'vazio';
}

export const STATUS_LABEL: Record<ModuleStatus, string> = {
  vazio: 'Não iniciado',
  andamento: 'Em andamento',
  concluido: 'Concluído',
};

export function StatusBadge({ status }: { status: ModuleStatus }) {
  if (status === 'concluido') return <Badge variant="ok">{STATUS_LABEL[status]}</Badge>;
  if (status === 'andamento')
    return (
      <span className="badge badge--info">
        <CircleDot size={12} aria-hidden="true" />
        {STATUS_LABEL[status]}
      </span>
    );
  return (
    <span className="badge">
      <CircleDashed size={12} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}
