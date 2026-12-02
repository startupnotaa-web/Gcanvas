/**
 * Preparação para captação: checklist do data room e lista de temas para o pacto de sócios.
 * A plataforma só organiza o que o aluno marca. Não gera cláusulas nem texto jurídico, e não avalia os documentos.
 */

export const STATUS_DOCUMENTO = ['pendente', 'andamento', 'pronto', 'nao_aplica'] as const;
export type StatusDocumento = (typeof STATUS_DOCUMENTO)[number];

export const STATUS_DOCUMENTO_LABEL: Record<StatusDocumento, string> = {
  pendente: 'Pendente',
  andamento: 'Em andamento',
  pronto: 'Pronto',
  nao_aplica: 'Não se aplica',
};

export interface ItemDataRoom {
  id: string;
  nome: string;
}

export interface CategoriaDataRoom {
  id: string;
  titulo: string;
  itens: ItemDataRoom[];
}

export const DATA_ROOM: CategoriaDataRoom[] = [
  {
    id: 'societario',
    titulo: 'Societário',
    itens: [
      { id: 'contrato_social', nome: 'Contrato social e alterações' },
      { id: 'cap_table', nome: 'Tabela de capitalização (cap table)' },
      { id: 'atas', nome: 'Atas de reuniões e assembleias de sócios' },
    ],
  },
  {
    id: 'financeiro',
    titulo: 'Financeiro',
    itens: [
      { id: 'projecao', nome: 'Projeção financeira (modelo de 5 anos)' },
      { id: 'caixa_real', nome: 'Fluxo de caixa realizado' },
      { id: 'rodadas_anteriores', nome: 'Aportes e instrumentos anteriores (SAFE, dívida conversível)' },
    ],
  },
  {
    id: 'propriedade_intelectual',
    titulo: 'Propriedade intelectual',
    itens: [
      { id: 'cessao_pi', nome: 'Cessão de propriedade intelectual pelos sócios e colaboradores' },
      { id: 'registros', nome: 'Registros de marca ou patente, se houver' },
    ],
  },
  {
    id: 'contratos',
    titulo: 'Contratos e obrigações',
    itens: [
      { id: 'contratos_clientes', nome: 'Contratos com os principais clientes' },
      { id: 'contratos_fornecedores', nome: 'Contratos com fornecedores relevantes' },
      { id: 'contratos_equipe', nome: 'Contratos de trabalho ou prestação de serviço da equipe' },
      { id: 'regularidade_fiscal', nome: 'Certidões e obrigações fiscais em dia (confirme com o contador)' },
    ],
  },
  {
    id: 'operacao',
    titulo: 'Operação e mercado',
    itens: [
      { id: 'pitch', nome: 'Pitch deck atualizado' },
      { id: 'evidencias', nome: 'Evidências de validação (entrevistas, pilotos, métricas)' },
      { id: 'hipoteses', nome: 'Quadro de hipóteses com os resultados' },
      { id: 'uso_recursos', nome: 'Plano de uso dos recursos captados' },
    ],
  },
];

export interface TemaPacto {
  id: string;
  tema: string;
  pergunta: string;
}

export const PACTO_TEMAS: TemaPacto[] = [
  { id: 'governanca', tema: 'Governança', pergunta: 'Quem decide o quê, e como é formado o conselho?' },
  { id: 'votos', tema: 'Votos e quórum', pergunta: 'Há direito de veto ou quórum qualificado para decisões importantes?' },
  { id: 'vesting', tema: 'Vesting', pergunta: 'Como as participações dos fundadores são liberadas ao longo do tempo?' },
  { id: 'saida', tema: 'Saída de sócio', pergunta: 'O que acontece se um sócio sair antes do prazo combinado?' },
  { id: 'preferencia', tema: 'Direito de preferência', pergunta: 'Há preferência para os sócios na venda de participações?' },
  { id: 'impasse', tema: 'Impasses', pergunta: 'Como resolver um empate entre sócios?' },
  { id: 'nao_concorrencia', tema: 'Não concorrência e confidencialidade', pergunta: 'Há cláusulas de não concorrência e de sigilo, e por quanto tempo valem?' },
  { id: 'ip', tema: 'Propriedade intelectual', pergunta: 'Todos os sócios cederam à empresa a propriedade intelectual que criaram?' },
];

export interface ResumoDataRoom {
  total: number;
  prontos: number;
  andamento: number;
  pendentes: number;
  naoAplica: number;
  aplicaveis: number;
  /** Percentual dos itens aplicáveis que estão prontos; null quando nenhum item se aplica. */
  percentualProntos: number | null;
}

/** Conta os status do data room. Item sem marcação conta como pendente. */
export function resumoDataRoom(status: Record<string, string | undefined>): ResumoDataRoom {
  const itens = DATA_ROOM.flatMap((c) => c.itens);
  let prontos = 0;
  let andamento = 0;
  let pendentes = 0;
  let naoAplica = 0;
  for (const item of itens) {
    const s = status[item.id];
    if (s === 'pronto') prontos++;
    else if (s === 'andamento') andamento++;
    else if (s === 'nao_aplica') naoAplica++;
    else pendentes++;
  }
  const aplicaveis = itens.length - naoAplica;
  return {
    total: itens.length,
    prontos,
    andamento,
    pendentes,
    naoAplica,
    aplicaveis,
    percentualProntos: aplicaveis > 0 ? (prontos / aplicaveis) * 100 : null,
  };
}

/** Quantos temas do pacto já foram discutidos com o advogado. */
export function resumoPacto(marcados: Record<string, boolean | undefined>) {
  const discutidos = PACTO_TEMAS.filter((t) => marcados[t.id] === true).length;
  return { total: PACTO_TEMAS.length, discutidos };
}
