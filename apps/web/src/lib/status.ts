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
