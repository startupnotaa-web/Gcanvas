import { EIXOS, type Eixo } from './incubacao';

/**
 * Ligação entre os módulos do gcanvas e os cinco eixos do Modelo CERNE 2025 (Anprotec/Sebrae), no nível Empreendimento.
 * Um módulo pode alimentar mais de um eixo. A ligação é uma proposta de trabalho, sujeita a revisão
 * da equipe do programa. Os módulos sem eixo (Síntese do negócio, Sumário executivo, Pitch) não entram.
 */
export const MAPA_CERNE: Record<string, Eixo[]> = {
  // Empreendedor: propósito, metas e a equipe
  ideario: ['empreendedor'],
  pn_pessoas: ['empreendedor'],
  // Tecnologia: solução, inovação e produto
  inovacao: ['tecnologia'],
  pn_tecnologia: ['tecnologia'],
  pn_produtos: ['tecnologia'],
  // Mercado: problema, cliente, oportunidades e vendas
  ideacao: ['mercado'],
  swot: ['mercado'],
  pn_mercado: ['mercado'],
  pn_marketing: ['mercado'],
  pmf: ['mercado'],
  // Gestão: processos, operação, riscos e formalização
  gerenciais: ['gestao'],
  pn_operacional: ['gestao'],
  pn_socioamb: ['gestao'],
  pn_risco: ['gestao'],
  pn_empresa: ['gestao'],
  // Capital: indicadores, custos e recursos
  kpi: ['capital'],
  pn_financeiro: ['capital'],
};

export interface ProgressoEixo {
  eixo: Eixo;
  nome: string;
  /** Média do preenchimento dos módulos ligados ao eixo (0 a 100). Não é maturidade. */
  pct: number;
  modulos: string[];
}

/** Preenchimento por eixo a partir do % concluído de cada módulo. Módulo sem dados conta como 0. */
export function progressoCerne(pcts: Record<string, number>): ProgressoEixo[] {
  return EIXOS.map(({ id, nome }) => {
    const modulos = Object.keys(MAPA_CERNE).filter((m) => MAPA_CERNE[m].includes(id));
    const soma = modulos.reduce((acc, m) => acc + (pcts[m] ?? 0), 0);
    const pct = modulos.length ? Math.round(soma / modulos.length) : 0;
    return { eixo: id, nome, pct, modulos };
  });
}
