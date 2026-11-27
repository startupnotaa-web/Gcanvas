/**
 * Cruzamento da matriz FOFA (SWOT) com pontuação, como no método G-CANVAS.
 *
 * Cada força ou fraqueza recebe uma nota de 0 a 3 contra cada oportunidade ou ameaça:
 * 0 = sem relação, 1 = pouco significativa, 2 = significativa, 3 = muito significativa.
 *
 * Quadrantes:
 * - QI   forças × oportunidades   (ofensiva)
 * - QII  forças × ameaças         (crescimento: usar forças para enfrentar ameaças)
 * - QIII fraquezas × oportunidades (desenvolvimento: corrigir fraquezas para aproveitar oportunidades)
 * - QIV  fraquezas × ameaças       (defesa)
 *
 * Capacidade ofensiva = QI − QIII; capacidade defensiva = QII − QIV;
 * posicionamento estratégico = ofensiva + defensiva.
 */

export type LadoInterno = 'forcas' | 'fraquezas';
export type LadoExterno = 'oportunidades' | 'ameacas';

/** Máximo de itens por lado usados no cruzamento (o método trabalha com até 5). */
export const MAX_ITENS_FOFA = 5;

/** Notas guardadas por par de textos, para sobreviver a reordenação dos itens. */
export type NotasFofa = Record<string, number>;

/** Separa um campo de texto livre em itens: uma linha por item, sem marcadores. */
export function itensDoCampo(texto: unknown): string[] {
  if (typeof texto !== 'string') return [];
  const vistos = new Set<string>();
  const itens: string[] = [];
  for (const bruto of texto.split(/\r?\n|;/)) {
    const t = bruto.replace(/^\s*(?:[-*•–]|\d+[.)])\s*/, '').trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (vistos.has(k)) continue;
    vistos.add(k);
    itens.push(t);
  }
  return itens;
}

export function chaveCruzamento(interno: string, externo: string): string {
  return `${interno.trim().toLowerCase()}||${externo.trim().toLowerCase()}`;
}

export function notaValida(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 0;
}

export interface ItensFofa {
  forcas: string[];
  fraquezas: string[];
  oportunidades: string[];
  ameacas: string[];
  /** Itens que ficaram de fora por passar do máximo. */
  excedentes: number;
}

export function itensFofa(campos: Record<string, unknown> | undefined): ItensFofa {
  const c = campos ?? {};
  let excedentes = 0;
  const pegar = (k: string) => {
    const todos = itensDoCampo(c[k]);
    excedentes += Math.max(0, todos.length - MAX_ITENS_FOFA);
    return todos.slice(0, MAX_ITENS_FOFA);
  };
  return {
    forcas: pegar('forcas'),
    fraquezas: pegar('fraquezas'),
    oportunidades: pegar('oportunidades'),
    ameacas: pegar('ameacas'),
    excedentes,
  };
}

export interface Quadrante {
  id: 'QI' | 'QII' | 'QIII' | 'QIV';
  nome: string;
  cruzamento: string;
  /** O que fazer com os cruzamentos fortes deste quadrante. */
  orientacao: string;
  pontos: number;
  /** Participação no total de pontos (0 a 1). null se não houver pontos. */
  participacao: number | null;
  /** Par com a maior nota no quadrante, se houver. */
  destaque: { interno: string; externo: string; nota: number } | null;
}

export interface ResultadoFofa {
  itens: ItensFofa;
  quadrantes: Quadrante[];
  total: number;
  capacidadeOfensiva: number;
  capacidadeDefensiva: number;
  posicionamento: number;
  /** Quantos cruzamentos possíveis e quantos já receberam nota (inclusive 0 explícito). */
  pares: number;
  avaliados: number;
  /** Leitura em uma frase, só a partir dos números. */
  leitura: string;
}

const DEF: Omit<Quadrante, 'pontos' | 'participacao' | 'destaque'>[] = [
  { id: 'QI', nome: 'Ofensiva', cruzamento: 'forças × oportunidades', orientacao: 'Use estas forças para aproveitar estas oportunidades.' },
  { id: 'QII', nome: 'Crescimento', cruzamento: 'forças × ameaças', orientacao: 'Use estas forças para reduzir o efeito destas ameaças.' },
  { id: 'QIII', nome: 'Desenvolvimento', cruzamento: 'fraquezas × oportunidades', orientacao: 'Corrija estas fraquezas para não perder estas oportunidades.' },
  { id: 'QIV', nome: 'Defesa', cruzamento: 'fraquezas × ameaças', orientacao: 'Reduza estas fraquezas antes que estas ameaças as explorem.' },
];

export function cruzarFofa(campos: Record<string, unknown> | undefined, notas: NotasFofa | undefined): ResultadoFofa {
  const itens = itensFofa(campos);
  const n = notas ?? {};
  const combos: [LadoInterno, LadoExterno][] = [
    ['forcas', 'oportunidades'],
    ['forcas', 'ameacas'],
    ['fraquezas', 'oportunidades'],
    ['fraquezas', 'ameacas'],
  ];
  let pares = 0;
  let avaliados = 0;
  const quadrantes: Quadrante[] = combos.map(([li, le], i) => {
    let pontos = 0;
    let destaque: Quadrante['destaque'] = null;
    for (const a of itens[li]) {
      for (const b of itens[le]) {
        pares++;
        const k = chaveCruzamento(a, b);
        if (k in n) avaliados++;
        const v = notaValida(n[k]);
        pontos += v;
        if (v > 0 && (!destaque || v > destaque.nota)) destaque = { interno: a, externo: b, nota: v };
      }
    }
    return { ...DEF[i], pontos, participacao: null, destaque };
  });
  const total = quadrantes.reduce((s, q) => s + q.pontos, 0);
  for (const q of quadrantes) q.participacao = total > 0 ? q.pontos / total : null;
  const [q1, q2, q3, q4] = quadrantes;
  const capacidadeOfensiva = q1.pontos - q3.pontos;
  const capacidadeDefensiva = q2.pontos - q4.pontos;
  const posicionamento = capacidadeOfensiva + capacidadeDefensiva;
  return {
    itens,
    quadrantes,
    total,
    capacidadeOfensiva,
    capacidadeDefensiva,
    posicionamento,
    pares,
    avaliados,
    leitura: lerPosicionamento(total, capacidadeOfensiva, capacidadeDefensiva, quadrantes),
  };
}

function lerPosicionamento(total: number, co: number, cd: number, qs: Quadrante[]): string {
  if (total === 0) return 'Dê notas aos cruzamentos para ver o posicionamento.';
  const maior = [...qs].sort((a, b) => b.pontos - a.pontos)[0];
  const ofensiva = co > 0 ? 'as forças pesam mais que as fraquezas diante das oportunidades' : co < 0 ? 'as fraquezas pesam mais que as forças diante das oportunidades' : 'forças e fraquezas se equilibram diante das oportunidades';
  const defensiva = cd > 0 ? 'as forças protegem mais do que as fraquezas expõem diante das ameaças' : cd < 0 ? 'as fraquezas expõem mais do que as forças protegem diante das ameaças' : 'forças e fraquezas se equilibram diante das ameaças';
  return `O quadrante com mais pontos é ${maior.id} (${maior.nome.toLowerCase()}). Na ofensiva, ${ofensiva}; na defensiva, ${defensiva}.`;
}

/** Remove notas de pares que não existem mais (itens apagados ou reescritos). */
export function limparNotas(campos: Record<string, unknown> | undefined, notas: NotasFofa | undefined): NotasFofa {
  const it = itensFofa(campos);
  const validas = new Set<string>();
  for (const a of [...it.forcas, ...it.fraquezas]) for (const b of [...it.oportunidades, ...it.ameacas]) validas.add(chaveCruzamento(a, b));
  const out: NotasFofa = {};
  for (const [k, v] of Object.entries(notas ?? {})) if (validas.has(k)) out[k] = notaValida(v);
  return out;
}

/** Cruzamento enviado à IA para sugerir estratégia. */
export interface ParFofa {
  quadrante: Quadrante['id'];
  interno: string;
  externo: string;
  nota: number;
}
