import type { TermoGlossario } from './glossarioInvestidor';
import { GLOSSARIO_INVESTIDOR } from './glossarioInvestidor';
import { GLOSSARIO_PROPRIEDADE_INDUSTRIAL } from './propriedadeIndustrial';

/**
 * Fonte única dos termos, usada pelo resumo de cada módulo e pela página de glossário.
 * Cada termo pertence a um tema. Os dois temas com dados hoje são propriedade industrial/inovação/tributos e captação.
 */
export const TEMA_PROPRIEDADE_INDUSTRIAL = 'Propriedade industrial, inovação e tributos';
export const TEMA_CAPTACAO = 'Captação';

export interface TermoComTema extends TermoGlossario {
  tema: string;
}

/** Termos que cada módulo mostra no resumo do topo. Máximo de seis por módulo. */
export const GLOSSARIO_MODULOS: Record<string, string[]> = {
  pn_empresa: ['Marco Legal das Startups', 'Inova Simples', 'Marca', 'Patente de invenção', 'ICT', 'NIT'],
  pn_financeiro: ['Burn rate', 'Runway', 'Pré-money', 'Diluição', 'SAFE', 'Pacto de sócios'],
};

/** Todos os termos, com o tema de cada um. */
export const GLOSSARIO_COMPLETO: TermoComTema[] = [
  ...GLOSSARIO_PROPRIEDADE_INDUSTRIAL.map((t) => ({ ...t, tema: TEMA_PROPRIEDADE_INDUSTRIAL })),
  ...GLOSSARIO_INVESTIDOR.map((t) => ({ ...t, tema: TEMA_CAPTACAO })),
];

/** Resolve os termos de um módulo, na ordem definida em GLOSSARIO_MODULOS. Ignora nomes que não existem. */
export function termosDoModulo(moduleId: string): TermoComTema[] {
  const nomes = GLOSSARIO_MODULOS[moduleId] ?? [];
  return nomes
    .map((nome) => GLOSSARIO_COMPLETO.find((t) => t.termo === nome))
    .filter((t): t is TermoComTema => t !== undefined);
}
