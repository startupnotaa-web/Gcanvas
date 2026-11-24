// Lógica pura da jornada (sem React, store ou rede), para poder ser testada em Node.
import { routes } from './routes';
import { statusFromPct, type ModuleStatus } from './status';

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
      canvas('gerenciais', 'Modelo de negócio'),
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
      // O PMF guarda progresso no backend (módulo "pmf"); o diagnóstico é feito na hora e não guarda.
      { id: 'pmf', name: 'Ajuste ao mercado', kind: 'module', to: routes.validacao },
    ],
  },
  { id: 'pitch', number: 5, name: 'Pitch', items: [{ id: 'pitch', name: 'Pitch', kind: 'page', to: routes.pitch }] },
];

/** Total de módulos com progresso salvo (7 do quadro + 11 do plano de negócios + PMF). */
export const TOTAL_MODULES = JOURNEY.flatMap((s) => s.items).filter((i) => i.kind === 'module').length;

/** Ferramentas fora da sequência. */
export const SECONDARY = [
  { id: 'mentor', name: 'Mentor IA', to: routes.mentor },
  { id: 'hipoteses', name: 'Hipóteses', to: routes.hipoteses },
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
  /** Módulos da etapa com 100% / total de módulos (só itens com progresso salvo). */
  done: number;
  total: number;
  status: ModuleStatus;
}

/** Progresso de cada etapa e item do projeto. Função pura: scripts/testar-jornada.mjs a testa. */
export function buildSteps(modules: Record<string, { pct_completo: number }>, pitchCount: number | null): StepProgress[] {
  return JOURNEY.map((step) => {
    const items: ItemProgress[] = step.items.map((item) => {
      let pct: number | null = null;
      if (item.kind === 'module') pct = modules[item.id]?.pct_completo ?? 0;
      else if (item.id === 'pitch') pct = pitchCount === null ? null : pitchCount > 0 ? 100 : 0;
      return { ...item, pct, status: statusFromPct(pct ?? 0) };
    });
    // Só itens com progresso salvo entram na conta. Etapa concluída = todos chegaram a 100%.
    const tracked = items.filter((i) => i.kind === 'module');
    const done = tracked.filter((i) => i.pct === 100).length;
    const status: ModuleStatus =
      tracked.length === 0
        ? items.every((i) => i.pct === 100)
          ? 'concluido'
          : 'vazio'
        : done === tracked.length
          ? 'concluido'
          : tracked.some((i) => (i.pct as number) > 0)
            ? 'andamento'
            : 'vazio';
    return { ...step, items, done, total: tracked.length, status };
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
