/**
 * Quadro de Hipóteses: cada suposição do negócio vira algo testável, com experimento, critério de
 * sucesso e evidências. Quem decide se a hipótese foi validada é a pessoa (ou o mentor), nunca a IA.
 * Os dados ficam no módulo "hipoteses" do projeto (campos.lista).
 */

export const MODULO_HIPOTESES = 'hipoteses';

export type StatusHipotese = 'nao_testada' | 'em_teste' | 'validada' | 'invalidada';
export type CategoriaHipotese = 'problema' | 'cliente' | 'solucao' | 'receita' | 'canais' | 'mercado' | 'outra';
export type TipoEvidencia = 'entrevista' | 'teste' | 'dado' | 'venda' | 'outro';

export interface Evidencia {
  id: string;
  tipo: TipoEvidencia;
  /** Data ISO (AAAA-MM-DD). */
  data: string;
  /** O que foi observado, sem dados pessoais de quem participou. */
  resumo: string;
  /** Endereço de um documento externo (planilha, gravação), se houver. */
  link?: string;
  /** Se a pessoa considera que a evidência apoia (true) ou contraria (false) a hipótese. */
  apoia: boolean | null;
}

export interface Hipotese {
  id: string;
  texto: string;
  categoria: CategoriaHipotese;
  /** De onde a hipótese nasceu, ex.: "Análise de mercado · SOM". */
  origem?: string;
  status: StatusHipotese;
  experimento: string;
  criterio: string;
  /** Meta numérica do experimento (ex.: 5 entrevistas). 0 = sem meta. */
  meta: number;
  evidencias: Evidencia[];
  sugeridaPelaIa?: boolean;
  /** Sugestão da IA ainda não aceita pela pessoa. */
  pendente?: boolean;
  /** O que mudou depois de invalidar (pivô). */
  aprendizado?: string;
  criadaEm: string;
  decididaEm?: string;
}

export const STATUS_HIPOTESE: { id: StatusHipotese; nome: string }[] = [
  { id: 'nao_testada', nome: 'Não testadas' },
  { id: 'em_teste', nome: 'Em teste' },
  { id: 'validada', nome: 'Validadas' },
  { id: 'invalidada', nome: 'Descartadas' },
];

export const CATEGORIAS_HIPOTESE: { id: CategoriaHipotese; nome: string }[] = [
  { id: 'problema', nome: 'Problema' },
  { id: 'cliente', nome: 'Cliente' },
  { id: 'solucao', nome: 'Solução' },
  { id: 'receita', nome: 'Receita' },
  { id: 'canais', nome: 'Canais' },
  { id: 'mercado', nome: 'Mercado' },
  { id: 'outra', nome: 'Outra' },
];

export function lerHipoteses(campos: unknown): Hipotese[] {
  const lista = (campos as { lista?: unknown } | null)?.lista;
  if (!Array.isArray(lista)) return [];
  return lista
    .filter((h): h is Hipotese => !!h && typeof h === 'object' && typeof (h as Hipotese).id === 'string')
    .map((h) => ({
      ...h,
      categoria: h.categoria ?? 'outra',
      status: h.status ?? 'nao_testada',
      experimento: h.experimento ?? '',
      criterio: h.criterio ?? '',
      meta: Number(h.meta) || 0,
      evidencias: Array.isArray(h.evidencias) ? h.evidencias : [],
    }));
}

export interface ResumoHipoteses {
  total: number;
  pendentes: number;
  porStatus: Record<StatusHipotese, number>;
  comEvidencia: number;
  evidencias: number;
  /** Validadas por categoria, usadas nos critérios de estágio. */
  validadasPorCategoria: Record<CategoriaHipotese, number>;
  pivos: number;
}

export function resumirHipoteses(lista: Hipotese[]): ResumoHipoteses {
  const aceitas = lista.filter((h) => !h.pendente);
  const porStatus: Record<StatusHipotese, number> = { nao_testada: 0, em_teste: 0, validada: 0, invalidada: 0 };
  const validadasPorCategoria: Record<CategoriaHipotese, number> = { problema: 0, cliente: 0, solucao: 0, receita: 0, canais: 0, mercado: 0, outra: 0 };
  let comEvidencia = 0;
  let evidencias = 0;
  for (const h of aceitas) {
    porStatus[h.status]++;
    if (h.evidencias.length > 0) comEvidencia++;
    evidencias += h.evidencias.length;
    if (h.status === 'validada') validadasPorCategoria[h.categoria]++;
  }
  return {
    total: aceitas.length,
    pendentes: lista.length - aceitas.length,
    porStatus,
    comEvidencia,
    evidencias,
    validadasPorCategoria,
    pivos: aceitas.filter((h) => h.status === 'invalidada' && (h.aprendizado ?? '').trim().length > 0).length,
  };
}

/** % do módulo: três hipóteses com pelo menos uma evidência cada = 100%. */
export function pctHipoteses(lista: Hipotese[]): number {
  return Math.min(100, Math.round((resumirHipoteses(lista).comEvidencia / 3) * 100));
}

/** A hipótese aceita mais arriscada sem evidência: receita e solução primeiro, depois a mais antiga. */
export function hipoteseMaisArriscada(lista: Hipotese[]): Hipotese | null {
  const peso: Record<CategoriaHipotese, number> = { receita: 0, solucao: 1, cliente: 2, problema: 3, mercado: 4, canais: 5, outra: 6 };
  const abertas = lista.filter((h) => !h.pendente && (h.status === 'nao_testada' || h.status === 'em_teste'));
  if (!abertas.length) return null;
  return [...abertas].sort((a, b) => a.evidencias.length - b.evidencias.length || peso[a.categoria] - peso[b.categoria] || a.criadaEm.localeCompare(b.criadaEm))[0];
}

/**
 * Acrescenta hipóteses novas a partir de textos (ex.: cada problema da Ideação), sem repetir
 * as que já existem com o mesmo texto. Devolve a lista nova e quantas entraram.
 */
export function acrescentarHipoteses(
  atuais: Hipotese[],
  textos: string[],
  categoria: CategoriaHipotese,
  origem: string,
  hoje: string = new Date().toISOString().slice(0, 10),
): { lista: Hipotese[]; novas: number } {
  const existentes = new Set(atuais.map((h) => h.texto.trim().toLowerCase()));
  const lista = [...atuais];
  let novas = 0;
  for (const bruto of textos) {
    const texto = bruto.trim().slice(0, 300);
    if (!texto || existentes.has(texto.toLowerCase())) continue;
    existentes.add(texto.toLowerCase());
    lista.push({
      id: `h-${hoje}-${lista.length}-${Math.random().toString(36).slice(2, 8)}`,
      texto,
      categoria,
      origem,
      status: 'nao_testada',
      experimento: '',
      criterio: '',
      meta: 0,
      evidencias: [],
      criadaEm: hoje,
    });
    novas++;
  }
  return { lista, novas };
}
