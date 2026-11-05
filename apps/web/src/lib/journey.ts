import { useEffect, useState } from 'react';
import { api } from './api';
import { routes } from './routes';
import { useProjectStore } from '../store/useProjectStore';
import { statusFromPct, type ModuleStatus } from '../components/Badge';

/**
 * A jornada do aluno: Ideação · Modelagem · Planejamento · Validação · Pitch.
 * Fonte única da navegação, da página do projeto e do "próximo passo".
 * Só mapeia rotas que já existem em App.tsx / CanvasRouter / PnRouter.
 */
export type StepId = 'ideacao' | 'modelagem' | 'planejamento' | 'validacao' | 'pitch';

export interface JourneyItem {
  /** id do módulo no backend (ModuleData.modulo) ou da página sem módulo. */
  id: string;
  name: string;
  /** `module`: tem pct_completo salvo. `page`: página sem progresso salvo (diagnóstico, PMF). */
  kind: 'module' | 'page';
  to: (projectId: string) => string;
}

export interface JourneyStepDef {
  id: StepId;
  number: number;
  name: string;
  items: JourneyItem[];
}

const canvas = (id: string, name: string): JourneyItem => ({ id, name, kind: 'module', to: (p) => routes.canvas(p, id) });
const pn = (id: string, name: string): JourneyItem => ({ id, name, kind: 'module', to: (p) => routes.pn(p, id) });

export const JOURNEY: JourneyStepDef[] = [
  { id: 'ideacao', number: 1, name: 'Ideação', items: [canvas('ideacao', 'Ideação'), canvas('ideario', 'Ideário estratégico')] },
  {
    id: 'modelagem',
    number: 2,
    name: 'Modelagem',
    items: [
      canvas('swot', 'Avaliação estratégica'),
      canvas('inovacao', 'Gestão da inovação'),
      canvas('gerenciais', 'Ações gerenciais'),
      canvas('kpi', 'Indicadores-chave'),
      canvas('canvas', 'Descrição do negócio'),
    ],
  },
  {
    id: 'planejamento',
    number: 3,
    name: 'Planejamento',
    items: [
      pn('pn_sumario', 'Sumário executivo'),
      pn('pn_empresa', 'A empresa'),
      pn('pn_produtos', 'Produtos e serviços'),
      pn('pn_mercado', 'Análise de mercado'),
      pn('pn_marketing', 'Plano de marketing'),
      pn('pn_operacional', 'Plano operacional'),
      pn('pn_pessoas', 'Gestão de pessoas'),
      pn('pn_tecnologia', 'Gestão da tecnologia'),
      pn('pn_socioamb', 'Gestão socioambiental'),
      pn('pn_financeiro', 'Plano financeiro'),
      pn('pn_risco', 'Análise de riscos'),
    ],
  },
  {
    id: 'validacao',
    number: 4,
    name: 'Validação',
    items: [
      { id: 'diagnostico', name: 'Diagnóstico', kind: 'page', to: routes.diagnostico },
      { id: 'validacao', name: 'Ajuste ao mercado (PMF)', kind: 'page', to: routes.validacao },
    ],
  },
  { id: 'pitch', number: 5, name: 'Pitch', items: [{ id: 'pitch', name: 'Pitch', kind: 'page', to: routes.pitch }] },
];

/** Ferramentas fora da sequência. */
export const SECONDARY = [
  { id: 'mercado', name: 'Mercado', to: routes.mercado },
  { id: 'equipe', name: 'Equipe', to: routes.equipe },
  { id: 'investidores', name: 'Investidores', to: routes.investidores },
  { id: 'exportar', name: 'Exportar', to: routes.exportar },
] as const;

/** Ordem plana da jornada, usada em "Anterior / Salvar e continuar". */
export const FLAT: JourneyItem[] = JOURNEY.flatMap((s) => s.items);

export function findItem(moduleId: string) {
  return FLAT.find((i) => i.id === moduleId);
}

export function stepOf(itemId: string) {
  return JOURNEY.find((s) => s.items.some((i) => i.id === itemId));
}

export function neighbours(moduleId: string) {
  const i = FLAT.findIndex((x) => x.id === moduleId);
  if (i < 0) return { prev: undefined, next: undefined };
  return { prev: FLAT[i - 1], next: FLAT[i + 1] };
}

export interface ItemProgress extends JourneyItem {
  /** null quando o painel não guarda progresso para esta página. */
  pct: number | null;
  status: ModuleStatus;
}

export interface StepProgress extends Omit<JourneyStepDef, 'items'> {
  items: ItemProgress[];
  /** Média dos itens com progresso salvo; null se nenhum item guarda progresso. */
  pct: number | null;
  status: ModuleStatus;
}

// Cache simples por projeto: o menu e a página do projeto compartilham a mesma contagem.
const pitchCache = new Map<string, number>();

/** Quantos pitches o projeto tem. null enquanto carrega ou se a chamada falhar. */
function usePitchCount(projectId: string | undefined) {
  const [count, setCount] = useState<number | null>(projectId ? pitchCache.get(projectId) ?? null : null);
  useEffect(() => {
    if (!projectId) return;
    let alive = true;
    api
      .get(`/projects/${projectId}/pitch`)
      .then((res) => {
        const n = Array.isArray(res.data) ? res.data.length : 0;
        pitchCache.set(projectId, n);
        if (alive) setCount(n);
      })
      .catch(() => {
        if (alive) setCount(pitchCache.get(projectId) ?? null);
      });
    return () => {
      alive = false;
    };
  }, [projectId]);
  return count;
}

/** Progresso de cada etapa e item do projeto, a partir do que já está no store. */
export function useJourney(projectId: string | undefined): StepProgress[] {
  const modules = useProjectStore((s) => s.modules);
  const pitchCount = usePitchCount(projectId);

  return JOURNEY.map((step) => {
    const items: ItemProgress[] = step.items.map((item) => {
      let pct: number | null = null;
      if (item.kind === 'module') pct = modules[item.id]?.pct_completo ?? 0;
      else if (item.id === 'pitch') pct = pitchCount === null ? null : pitchCount > 0 ? 100 : 0;
      return { ...item, pct, status: statusFromPct(pct ?? 0) };
    });
    const tracked = items.filter((i) => i.pct !== null);
    const pct = tracked.length ? Math.round(tracked.reduce((s, i) => s + (i.pct as number), 0) / tracked.length) : null;
    // Etapa só conta como concluída quando todos os itens com progresso salvo chegaram a 100%.
    const status: ModuleStatus =
      tracked.length === 0 ? 'vazio' : tracked.every((i) => i.pct === 100) ? 'concluido' : tracked.some((i) => (i.pct as number) > 0) ? 'andamento' : 'vazio';
    return { ...step, items, pct, status };
  });
}

/** Primeiro item ainda incompleto, na ordem da jornada. */
export function nextItem(steps: StepProgress[]): { item: ItemProgress; started: boolean } | null {
  const all = steps.flatMap((s) => s.items);
  const started = all.some((i) => i.kind === 'module' && (i.pct ?? 0) > 0);
  const pending = all.find((i) => i.kind === 'module' && (i.pct ?? 0) < 100);
  if (pending) return { item: pending, started };
  const page = all.find((i) => i.kind === 'page' && i.pct !== 100);
  return page ? { item: page, started: true } : null;
}

// ── Módulo concluído nesta sessão: dispara o preenchimento animado do quadro ──
const KEY = (projectId: string) => `gc:concluidos:${projectId}`;

export function markCompleted(projectId: string, moduleId: string) {
  try {
    const list = new Set<string>(JSON.parse(sessionStorage.getItem(KEY(projectId)) || '[]'));
    list.add(moduleId);
    sessionStorage.setItem(KEY(projectId), JSON.stringify([...list]));
  } catch {
    /* sessionStorage pode estar bloqueado: a animação só deixa de tocar. */
  }
}

/** Lê e limpa os módulos concluídos nesta sessão. */
export function consumeCompleted(projectId: string): string[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY(projectId)) || '[]') as string[];
    sessionStorage.removeItem(KEY(projectId));
    return list;
  } catch {
    return [];
  }
}
