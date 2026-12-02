/**
 * Ponte entre o quadro gcanvas (síntese inicial) e os capítulos do Planejamento (aprofundamento).
 * Para cada capítulo, os campos do quadro que ele aprofunda. O capítulo mostra esse texto como
 * referência; não há sincronização: se algo mudar, a pessoa decide se volta ao quadro para ajustar.
 */
export interface FonteQuadro {
  modulo: 'ideacao' | 'ideario' | 'swot' | 'inovacao' | 'gerenciais' | 'kpi' | 'canvas';
  campo: string;
  rotulo: string;
}

export const PONTE_GCANVAS: Record<string, FonteQuadro[]> = {
  pn_empresa: [
    { modulo: 'ideario', campo: 'missao', rotulo: 'Por que o projeto existe' },
    { modulo: 'ideario', campo: 'visao', rotulo: 'Aonde quer chegar' },
    { modulo: 'ideario', campo: 'valores', rotulo: 'Princípios' },
    { modulo: 'ideario', campo: 'metas', rotulo: 'Metas' },
  ],
  pn_produtos: [
    { modulo: 'ideacao', campo: 'solucoes', rotulo: 'Como você pretende resolver' },
    { modulo: 'ideacao', campo: 'ofertaValor', rotulo: 'Dor que alivia ou ganho que cria' },
    { modulo: 'inovacao', campo: 'tiposInovacao', rotulo: 'Tipo de inovação' },
  ],
  pn_mercado: [
    { modulo: 'ideacao', campo: 'publicoAlvo', rotulo: 'Quem sente o problema' },
    { modulo: 'gerenciais', campo: 'segmentacao', rotulo: 'Quem é o cliente' },
    { modulo: 'ideacao', campo: 'cenarios', rotulo: 'O que mudou no mundo' },
    { modulo: 'swot', campo: 'oportunidades', rotulo: 'Oportunidades' },
    { modulo: 'swot', campo: 'ameacas', rotulo: 'Ameaças' },
  ],
  pn_marketing: [
    { modulo: 'gerenciais', campo: 'segmentacao', rotulo: 'Quem é o cliente' },
    { modulo: 'gerenciais', campo: 'canais', rotulo: 'Como o cliente chega até você' },
    { modulo: 'gerenciais', campo: 'relacionamento', rotulo: 'Como conquista e mantém clientes' },
  ],
  pn_operacional: [
    { modulo: 'gerenciais', campo: 'atividadesChave', rotulo: 'O que precisa fazer muito bem' },
    { modulo: 'gerenciais', campo: 'recursosChave', rotulo: 'Do que não pode abrir mão' },
    { modulo: 'gerenciais', campo: 'parceriasChave', rotulo: 'Parcerias' },
  ],
  pn_pessoas: [
    { modulo: 'gerenciais', campo: 'time', rotulo: 'Quem está no time hoje' },
    { modulo: 'ideario', campo: 'valores', rotulo: 'Princípios' },
  ],
  pn_tecnologia: [
    { modulo: 'gerenciais', campo: 'gestaoTecnologia', rotulo: 'Gestão da tecnologia' },
    { modulo: 'inovacao', campo: 'tiposInovacao', rotulo: 'Tipo de inovação' },
    { modulo: 'gerenciais', campo: 'recursosChave', rotulo: 'Do que não pode abrir mão' },
    { modulo: 'inovacao', campo: 'horizonte3', rotulo: 'Aposta de longo prazo' },
  ],
  pn_socioamb: [
    { modulo: 'gerenciais', campo: 'gestaoSocioambiental', rotulo: 'Gestão socioambiental' },
    { modulo: 'ideario', campo: 'missao', rotulo: 'Por que o projeto existe' },
    { modulo: 'ideario', campo: 'valores', rotulo: 'Princípios' },
  ],
  pn_financeiro: [
    { modulo: 'gerenciais', campo: 'fontesReceita', rotulo: 'Como o dinheiro entra' },
    { modulo: 'kpi', campo: 'investimentos', rotulo: 'Investimento inicial' },
    { modulo: 'kpi', campo: 'custos', rotulo: 'Custos' },
    { modulo: 'kpi', campo: 'faturamento', rotulo: 'Faturamento esperado' },
    { modulo: 'kpi', campo: 'lucro', rotulo: 'Quanto sobra de cada venda' },
    { modulo: 'kpi', campo: 'metricaPrincipal', rotulo: 'Métrica principal e meta' },
  ],
  pn_risco: [
    { modulo: 'swot', campo: 'fraquezas', rotulo: 'Fraquezas' },
    { modulo: 'swot', campo: 'ameacas', rotulo: 'Ameaças' },
  ],
};
