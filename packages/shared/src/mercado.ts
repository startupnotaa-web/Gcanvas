/**
 * Módulo Mercado: concorrentes e perfis de cliente mantidos pela pessoa (a pesquisa da IA é ponto de
 * partida, não verdade). Os dados ficam no módulo "mercado" do projeto. Os resumos em texto alimentam
 * o contexto do Mentor IA e a exportação.
 */

export const MODULO_MERCADO = 'mercado';

export type TipoConcorrente = 'direto' | 'indireto' | 'substituto';

export interface Concorrente {
  id: string;
  nome: string;
  tipo: TipoConcorrente;
  /** O que ele oferece e para quem. */
  oferta: string;
  preco: string;
  pontoForte: string;
  pontoFraco: string;
  /** Como você se diferencia dele. */
  diferencial: string;
  fonte: string;
}

export interface PerfilCliente {
  id: string;
  nome: string;
  /** Quem é: características que permitem encontrar essas pessoas ou empresas. */
  quem: string;
  dor: string;
  /** Como resolve o problema hoje (o concorrente real, às vezes uma planilha). */
  solucaoAtual: string;
  /** Quem decide e quem paga a compra. */
  decisao: string;
  /** Quantos existem, segundo a fonte indicada. */
  tamanho: string;
  fonte: string;
  prioritario: boolean;
}

export interface DadosMercado {
  concorrentes: Concorrente[];
  perfis: PerfilCliente[];
}

export function lerMercado(campos: unknown): DadosMercado {
  const c = (campos ?? {}) as Partial<DadosMercado>;
  return {
    concorrentes: Array.isArray(c.concorrentes) ? c.concorrentes : [],
    perfis: Array.isArray(c.perfis) ? c.perfis : [],
  };
}

const NOME_TIPO: Record<TipoConcorrente, string> = { direto: 'direto', indireto: 'indireto', substituto: 'substituto' };

/** Texto curto para o contexto da IA e a exportação. */
export function resumoMercado(d: DadosMercado): { resumo_concorrentes: string; resumo_perfis: string } {
  const conc = d.concorrentes
    .filter((c) => c.nome.trim())
    .map((c) => `${c.nome} (${NOME_TIPO[c.tipo] ?? c.tipo})${c.diferencial ? `: diferencial nosso — ${c.diferencial}` : ''}`)
    .join('; ');
  const perf = d.perfis
    .filter((p) => p.nome.trim())
    .map((p) => `${p.nome}${p.prioritario ? ' [prioritário]' : ''}${p.dor ? `: dor — ${p.dor}` : ''}${p.solucaoAtual ? `; hoje resolve com ${p.solucaoAtual}` : ''}`)
    .join('; ');
  return { resumo_concorrentes: conc.slice(0, 1500), resumo_perfis: perf.slice(0, 1500) };
}

/** % do módulo: pelo menos 3 concorrentes e 1 perfil de cliente com dor descrita. */
export function pctMercado(d: DadosMercado): number {
  const conc = Math.min(3, d.concorrentes.filter((c) => c.nome.trim()).length) / 3;
  const perf = d.perfis.some((p) => p.nome.trim() && p.dor.trim()) ? 1 : 0;
  return Math.round(((conc + perf) / 2) * 100);
}
