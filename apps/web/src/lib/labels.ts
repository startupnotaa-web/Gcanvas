/** Rótulos de exibição para valores que o backend guarda como texto livre. */
export const ESTAGIOS = [
  { value: 'Ideacao', label: 'Ideação' },
  { value: 'Validacao', label: 'Validação' },
  { value: 'Tracao', label: 'Tração' },
  { value: 'Crescimento', label: 'Crescimento' },
  { value: 'Escala', label: 'Escala' },
] as const;

export const SETORES = [
  'SaaS',
  'E-commerce',
  'Healthtech',
  'Fintech',
  'Edtech',
  'Agtech',
  'Hardware',
  'Serviços',
  'Outro',
] as const;

export const estagioLabel = (v?: string | null) => ESTAGIOS.find((e) => e.value === v)?.label ?? v ?? 'Não definido';

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR');
