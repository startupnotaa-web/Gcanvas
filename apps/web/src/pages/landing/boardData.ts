/**
 * Geometria do quadro G-Canvas — página 1 de docs/metodologia/gcanvas.pdf.
 * Espaço de desenho 1000 × 700 (proporção 1,43:1 do quadro impresso).
 * Fonte única: o SVG de contornos e os blocos HTML são gerados daqui.
 */
export const BOARD_W = 1000;
export const BOARD_H = 700;
/** Chanfro (45°) nos cantos superior-esquerdo e inferior-direito das caixas. */
export const BOX_CHAMFER = 7;

export type Frame = { id: string; x: number; y: number; w: number; h: number };
export type Strip = { id: string; title: string; x: number; y: number; w: number; order: number };
export type Box = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Chave do texto digitado nesta caixa (projeto exemplo). */
  typed?: TypedKey;
};

export type TypedKey = 'ideia' | 'forcas' | 'missao' | 'faturamento';

/** Molduras tracejadas de cada bloco do quadro. */
export const frames: Frame[] = [
  { id: 'ideacao',   x: 0,   y: 0,   w: 294, h: 157 },
  { id: 'descricao', x: 0,   y: 162, w: 294, h: 160 },
  { id: 'ideario',   x: 0,   y: 327, w: 294, h: 373 },
  { id: 'avaliacao', x: 301, y: 0,   w: 349, h: 322 },
  { id: 'inovacao',  x: 301, y: 327, w: 349, h: 152 },
  { id: 'acoes',     x: 657, y: 0,   w: 343, h: 479 },
  { id: 'kpi',       x: 301, y: 484, w: 699, h: 216 },
];

/** Faixas pretas de título. `order` define a cascata (ordem de leitura). */
export const strips: Strip[] = [
  { id: 'ideacao',   title: 'Ideação',                   x: 3,   y: 3,   w: 288, order: 0 },
  { id: 'avaliacao', title: 'Avaliação estratégica',     x: 304, y: 3,   w: 343, order: 1 },
  { id: 'acoes',     title: 'Ações gerenciais',          x: 660, y: 3,   w: 337, order: 2 },
  { id: 'descricao', title: 'Descrição do negócio',      x: 3,   y: 165, w: 288, order: 3 },
  { id: 'inovacao',  title: 'Gestão da inovação',        x: 304, y: 330, w: 343, order: 4 },
  { id: 'ideario',   title: 'Ideário estratégico',       x: 3,   y: 330, w: 288, order: 5 },
  { id: 'kpi',       title: 'Indicadores-chave de performance', x: 304, y: 487, w: 693, order: 6 },
];

export const boxes: Box[] = [
  // Ideação e descrição
  { id: 'ideia',    label: 'Ideia',    x: 38, y: 52,  w: 229, h: 98, typed: 'ideia' },
  { id: 'briefing', label: 'Briefing', x: 33, y: 209, w: 229, h: 96 },
  // Ideário estratégico
  { id: 'missao',     label: 'Missão',     x: 11, y: 377, w: 273, h: 66, typed: 'missao' },
  { id: 'visao',      label: 'Visão',      x: 11, y: 457, w: 273, h: 66 },
  { id: 'principios', label: 'Princípios', x: 11, y: 540, w: 273, h: 67 },
  { id: 'metas',      label: 'Metas',      x: 11, y: 623, w: 273, h: 66 },
  // Avaliação estratégica (FOFA)
  { id: 'forcas',        label: 'Forças',        x: 312, y: 47,  w: 148, h: 120, typed: 'forcas' },
  { id: 'fraquezas',     label: 'Fraquezas',     x: 490, y: 47,  w: 148, h: 120 },
  { id: 'oportunidades', label: 'Oportunidades', x: 312, y: 189, w: 148, h: 118 },
  { id: 'ameacas',       label: 'Ameaças',       x: 490, y: 189, w: 148, h: 118 },
  // Gestão da inovação
  { id: 'tipos', label: 'Tipos de inovação', x: 312, y: 370, w: 321, h: 94 },
  // Ações gerenciais
  { id: 'mercadologica',  label: 'Gestão mercadológica',  x: 672, y: 50,  w: 150, h: 125 },
  { id: 'pessoas',        label: 'Gestão de pessoas',     x: 835, y: 50,  w: 149, h: 125 },
  { id: 'producao',       label: 'Gestão da produção',    x: 672, y: 193, w: 150, h: 126 },
  { id: 'tecnologia',     label: 'Gestão da tecnologia',  x: 835, y: 193, w: 149, h: 126 },
  { id: 'socioambiental', label: 'Gestão socioambiental', x: 672, y: 335, w: 150, h: 126 },
  { id: 'financeira',     label: 'Gestão financeira',     x: 835, y: 335, w: 149, h: 126 },
  // Indicadores-chave
  { id: 'investimentos', label: 'Investimentos iniciais', x: 357, y: 537, w: 126, h: 115 },
  { id: 'faturamento',   label: 'Faturamento mensal',     x: 510, y: 537, w: 126, h: 115, typed: 'faturamento' },
  { id: 'prazo',         label: 'Prazo de retorno',       x: 662, y: 537, w: 126, h: 115 },
  { id: 'equilibrio',    label: 'Ponto de equilíbrio',    x: 814, y: 537, w: 126, h: 115 },
];

/** Cruz da matriz FOFA: [x1, y1, x2, y2]. */
export const crossLines: [number, number, number, number][] = [
  [475, 45, 475, 310],
  [314, 179, 633, 179],
];

/** Selo "G-CANVAS" no canto inferior direito do quadro. */
export const badge = { x: 882, y: 665, w: 108, h: 24 };

/** Projeto exemplo digitado no hero. Ilustrativo. */
export const exampleProject = {
  name: 'Cozinha Coletiva',
  typed: {
    ideia: 'Marmita saudável a preço de RU para campi sem restaurante.',
    forcas: 'Parceria com o curso de Nutrição.',
    missao: 'Alimentar quem estuda longe.',
    faturamento: 'R$ 18 mil no mês 6.',
  } satisfies Record<TypedKey, string>,
  /** Início (ms desde o começo da sequência) e ms por caractere de cada digitação. */
  timing: {
    ideia: { start: 1600, perChar: 13 },
    forcas: { start: 1950, perChar: 16 },
    missao: { start: 2250, perChar: 14 },
    faturamento: { start: 2650, perChar: 18 },
  } satisfies Record<TypedKey, { start: number; perChar: number }>,
  /** Instante (ms) em que o selo entra. */
  sealAt: 3000,
};
