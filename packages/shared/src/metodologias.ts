/**
 * Metodologia e referências de cada módulo.
 *
 * Fonte única: o cabeçalho do módulo mostra o método e a lista de referências, e a última
 * etapa da trilha ("Metodologia e referências") é montada a partir daqui. A plataforma não
 * alega método próprio: cada módulo aplica um método conhecido e diz de onde ele vem.
 *
 * Só entram obras que existem e que o módulo de fato aplica. Títulos em português quando há
 * edição brasileira conhecida; o ano é o da edição original.
 */

export type TipoReferencia = 'livro' | 'artigo' | 'norma' | 'lei' | 'guia';

export interface Referencia {
  autores: string;
  titulo: string;
  ano?: number;
  tipo: TipoReferencia;
  /** O que o módulo usa dessa obra, em uma frase. */
  uso: string;
}

export interface Metodologia {
  /** Nome curto do método, mostrado no cabeçalho do módulo. */
  metodo: string;
  /** Como o módulo aplica o método, em uma ou duas frases. */
  comoAplica: string;
  referencias: Referencia[];
  /** Orientação prática que não é uma obra (ex.: procurar um contador). */
  dica?: string;
}

const OSTERWALDER_BMG: Referencia = {
  autores: 'Alexander Osterwalder e Yves Pigneur',
  titulo: 'Business Model Generation: inovação em modelos de negócios',
  ano: 2010,
  tipo: 'livro',
  uso: 'Os nove blocos do quadro de modelo de negócio.',
};

const BLANK_DORF: Referencia = {
  autores: 'Steve Blank e Bob Dorf',
  titulo: 'Startup: manual do empreendedor',
  ano: 2012,
  tipo: 'livro',
  uso: 'Descoberta do cliente: sair do escritório e testar as hipóteses com quem tem o problema.',
};

const RIES: Referencia = {
  autores: 'Eric Ries',
  titulo: 'A startup enxuta',
  ano: 2011,
  tipo: 'livro',
  uso: 'Ciclo construir, medir e aprender, e métricas que orientam decisões.',
};

const KOTLER_KELLER: Referencia = {
  autores: 'Philip Kotler e Kevin Lane Keller',
  titulo: 'Administração de marketing',
  tipo: 'livro',
  uso: 'Segmentação, análise do ambiente e ciclo de vida do produto.',
};

const SEBRAE_PN: Referencia = {
  autores: 'SEBRAE',
  titulo: 'Como elaborar um plano de negócio',
  ano: 2013,
  tipo: 'guia',
  uso: 'Estrutura das seções do plano de negócio.',
};

const DORNELAS: Referencia = {
  autores: 'José Dornelas',
  titulo: 'Empreendedorismo: transformando ideias em negócios',
  tipo: 'livro',
  uso: 'Plano de negócio como ferramenta de planejamento, não só de captação.',
};

const LGPD: Referencia = {
  autores: 'Brasil',
  titulo: 'Lei nº 13.709/2018 — Lei Geral de Proteção de Dados Pessoais (LGPD)',
  ano: 2018,
  tipo: 'lei',
  uso: 'Bases legais, direitos dos titulares e segurança dos dados pessoais.',
};

export const METODOLOGIAS: Record<string, Metodologia> = {
  ideacao: {
    metodo: 'Problema, público e solução · Value Proposition Design',
    comoAplica:
      'Parte do problema e de quem o sente antes de chegar à solução, e termina numa oferta de valor que liga uma à outra.',
    referencias: [
      {
        autores: 'Alexander Osterwalder, Yves Pigneur, Greg Bernarda e Alan Smith',
        titulo: 'Value Proposition Design: como construir propostas de valor inovadoras',
        ano: 2014,
        tipo: 'livro',
        uso: 'Tarefas, dores e ganhos do cliente, e o encaixe com a oferta de valor.',
      },
      {
        autores: 'Clayton M. Christensen, Taddy Hall, Karen Dillon e David S. Duncan',
        titulo: 'Muito além da sorte: processos inovadores para entender o que os clientes querem',
        ano: 2016,
        tipo: 'livro',
        uso: 'Teoria dos "trabalhos a serem feitos" (jobs to be done) para descrever o problema.',
      },
      BLANK_DORF,
    ],
  },
  ideario: {
    metodo: 'Golden Circle (Simon Sinek)',
    comoAplica:
      'Missão, visão e valores começam pelo porquê do negócio; as metas tornam a visão verificável.',
    referencias: [
      {
        autores: 'Simon Sinek',
        titulo: 'Comece pelo porquê',
        ano: 2009,
        tipo: 'livro',
        uso: 'O círculo dourado: porquê, como e o quê.',
      },
      {
        autores: 'James C. Collins e Jerry I. Porras',
        titulo: 'Building Your Company’s Vision (Harvard Business Review)',
        ano: 1996,
        tipo: 'artigo',
        uso: 'Ideologia central (propósito e valores) separada do futuro pretendido.',
      },
      {
        autores: 'John Doerr',
        titulo: 'Avalie o que importa',
        ano: 2018,
        tipo: 'livro',
        uso: 'Metas no formato de objetivos e resultados-chave (OKRs).',
      },
    ],
  },
  swot: {
    metodo: 'Análise FOFA com cruzamento pontuado (matriz TOWS)',
    comoAplica:
      'Forças e fraquezas (internas) são cruzadas com oportunidades e ameaças (externas); as notas de 0 a 3 por par mostram a postura estratégica predominante.',
    referencias: [
      {
        autores: 'Heinz Weihrich',
        titulo: 'The TOWS Matrix: a tool for situational analysis (Long Range Planning, v. 15, n. 2)',
        ano: 1982,
        tipo: 'artigo',
        uso: 'O cruzamento dos quatro quadrantes que gera estratégias.',
      },
      KOTLER_KELLER,
    ],
  },
  inovacao: {
    metodo: 'Manual de Oslo + Três Horizontes',
    comoAplica:
      'Classifica a inovação pelo tipo (produto ou processo de negócio) e pelo grau de novidade, e distribui as iniciativas entre o negócio atual, o que está emergindo e as apostas de longo prazo.',
    referencias: [
      {
        autores: 'OCDE e Eurostat',
        titulo: 'Manual de Oslo, 4ª edição',
        ano: 2018,
        tipo: 'guia',
        uso: 'Definição e tipos de inovação usados por governos e agências de fomento.',
      },
      {
        autores: 'Mehrdad Baghai, Stephen Coley e David White',
        titulo: 'The Alchemy of Growth',
        ano: 1999,
        tipo: 'livro',
        uso: 'Os três horizontes de crescimento.',
      },
      {
        autores: 'David L. Rogers',
        titulo: 'Transformação digital: repensando o seu negócio para a era digital',
        ano: 2016,
        tipo: 'livro',
        uso: 'Clientes, competição, dados, inovação e valor como domínios da estratégia digital.',
      },
    ],
  },
  gerenciais: {
    metodo: 'Business Model Canvas (Osterwalder)',
    comoAplica: 'Descreve em nove blocos como o negócio cria, entrega e captura valor.',
    referencias: [
      OSTERWALDER_BMG,
      {
        autores: 'Ash Maurya',
        titulo: 'Comece sua startup enxuta (Running Lean)',
        ano: 2012,
        tipo: 'livro',
        uso: 'Tratar cada bloco como hipótese a validar.',
      },
    ],
  },
  kpi: {
    metodo: 'Unit economics + ponto de equilíbrio',
    comoAplica:
      'Compara o custo de conquistar um cliente com o que ele deixa ao longo do tempo, e mostra quanto é preciso vender para cobrir os custos.',
    referencias: [
      {
        autores: 'Alistair Croll e Benjamin Yoskovitz',
        titulo: 'Lean Analytics: use dados para construir uma startup melhor e mais rápido',
        ano: 2013,
        tipo: 'livro',
        uso: 'Qual métrica importa em cada estágio e tipo de negócio.',
      },
      RIES,
    ],
  },
  canvas: {
    metodo: 'Síntese integrada do modelo',
    comoAplica:
      'Reúne o que foi respondido nos módulos anteriores para checar coerência entre problema, público, oferta e modelo de negócio.',
    referencias: [OSTERWALDER_BMG, BLANK_DORF],
  },
  hipoteses: {
    metodo: 'Hipóteses testáveis e experimentos',
    comoAplica:
      'Cada suposição vira uma hipótese com critério de sucesso, um experimento e a evidência que a confirma ou derruba.',
    referencias: [
      {
        autores: 'David J. Bland e Alexander Osterwalder',
        titulo: 'Testing Business Ideas',
        ano: 2019,
        tipo: 'livro',
        uso: 'Hipóteses de desejabilidade, viabilidade e praticabilidade, e a escolha do experimento.',
      },
      RIES,
      BLANK_DORF,
    ],
  },
  mercado: {
    metodo: 'Pesquisa de mercado e TAM / SAM / SOM',
    comoAplica:
      'Dimensiona o mercado de cima para baixo e de baixo para cima, e registra entrevistas sem dados pessoais dos entrevistados.',
    referencias: [
      {
        autores: 'Rob Fitzpatrick',
        titulo: 'The Mom Test',
        ano: 2013,
        tipo: 'livro',
        uso: 'Perguntas sobre o passado e o comportamento real, não sobre opiniões e intenções.',
      },
      BLANK_DORF,
      KOTLER_KELLER,
    ],
  },
  pn_sumario: {
    metodo: 'Sumário executivo',
    comoAplica: 'Resume o plano em uma página: problema, solução, mercado, modelo, equipe e o que se pede.',
    referencias: [SEBRAE_PN, DORNELAS],
  },
  pn_empresa: {
    metodo: 'Estrutura jurídica e societária',
    comoAplica: 'Registra forma jurídica, enquadramento tributário, sócios e localização.',
    referencias: [
      {
        autores: 'Brasil',
        titulo: 'Lei Complementar nº 182/2021 — Marco Legal das Startups',
        ano: 2021,
        tipo: 'lei',
        uso: 'Enquadramento de startup, investidor-anjo e ambiente regulatório experimental.',
      },
      {
        autores: 'Felipe Matos',
        titulo: '10 mil startups',
        ano: 2017,
        tipo: 'livro',
        uso: 'Formalização e primeiros passos de uma startup no Brasil.',
      },
      SEBRAE_PN,
    ],
    dica: 'Para escolher o regime tributário (Simples Nacional, Lucro Presumido ou Lucro Real), consulte um contador.',
  },
  pn_produtos: {
    metodo: 'Portfólio e ciclo de vida',
    comoAplica:
      'Descreve cada produto ou serviço, o estágio em que está e como ele se protege (marca, patente, software ou segredo).',
    referencias: [
      KOTLER_KELLER,
      {
        autores: 'Bruce Henderson (Boston Consulting Group)',
        titulo: 'The Product Portfolio',
        ano: 1970,
        tipo: 'artigo',
        uso: 'A matriz de crescimento e participação para equilibrar o portfólio.',
      },
      {
        autores: 'Brasil',
        titulo: 'Lei nº 9.279/1996 — Lei da Propriedade Industrial',
        ano: 1996,
        tipo: 'lei',
        uso: 'Patentes, desenhos industriais e marcas registrados no INPI.',
      },
    ],
  },
  pn_mercado: {
    metodo: 'TAM / SAM / SOM',
    comoAplica:
      'Mercado total, a parte que o negócio consegue atender e a fatia que pretende conquistar, com as fontes de cada número.',
    referencias: [BLANK_DORF, KOTLER_KELLER],
  },
  pn_marketing: {
    metodo: 'Métricas pirata (AARRR)',
    comoAplica:
      'Organiza o plano pelas etapas aquisição, ativação, retenção, receita e indicação, com uma métrica para cada uma.',
    referencias: [
      {
        autores: 'Dave McClure',
        titulo: 'Startup Metrics for Pirates: AARRR! (apresentação)',
        ano: 2007,
        tipo: 'artigo',
        uso: 'As cinco etapas do funil.',
      },
      {
        autores: 'Gabriel Weinberg e Justin Mares',
        titulo: 'Tração',
        ano: 2015,
        tipo: 'livro',
        uso: 'Os canais de aquisição e como testá-los um a um.',
      },
      {
        autores: 'Philip Kotler, Hermawan Kartajaya e Iwan Setiawan',
        titulo: 'Marketing 4.0: do tradicional ao digital',
        ano: 2016,
        tipo: 'livro',
        uso: 'O caminho do cliente e o papel da recomendação.',
      },
      {
        autores: 'Daniel Rowles',
        titulo: 'Digital Branding',
        ano: 2014,
        tipo: 'livro',
        uso: 'Marca construída pela experiência nos canais digitais.',
      },
    ],
  },
  pn_operacional: {
    metodo: 'Cadeia de valor',
    comoAplica:
      'Descreve as atividades que entregam o produto ou o serviço, onde está o gargalo e como a equipe executa.',
    referencias: [
      {
        autores: 'Michael E. Porter',
        titulo: 'Vantagem competitiva',
        ano: 1985,
        tipo: 'livro',
        uso: 'Atividades primárias e de apoio da cadeia de valor.',
      },
      {
        autores: 'Eliyahu M. Goldratt e Jeff Cox',
        titulo: 'A meta',
        ano: 1984,
        tipo: 'livro',
        uso: 'Teoria das restrições: o gargalo define a capacidade do sistema.',
      },
      {
        autores: 'Jeff Sutherland',
        titulo: 'Scrum: a arte de fazer o dobro do trabalho na metade do tempo',
        ano: 2014,
        tipo: 'livro',
        uso: 'Ciclos curtos com revisão ao fim de cada um.',
      },
    ],
  },
  pn_pessoas: {
    metodo: 'Design organizacional',
    comoAplica: 'Define papéis, responsabilidades, cultura e as contratações que o plano exige.',
    referencias: [
      {
        autores: 'Reed Hastings e Erin Meyer',
        titulo: 'A regra é não ter regras',
        ano: 2020,
        tipo: 'livro',
        uso: 'Cultura de liberdade com responsabilidade.',
      },
      {
        autores: 'Idalberto Chiavenato',
        titulo: 'Gestão de pessoas',
        tipo: 'livro',
        uso: 'Recrutamento, desenvolvimento e retenção.',
      },
    ],
  },
  pn_tecnologia: {
    metodo: 'Arquitetura e segurança da informação',
    comoAplica: 'Descreve a tecnologia usada, como os dados são protegidos e como o negócio cumpre a LGPD.',
    referencias: [
      LGPD,
      {
        autores: 'ABNT',
        titulo: 'NBR ISO/IEC 27001 — Sistemas de gestão da segurança da informação',
        tipo: 'norma',
        uso: 'Controles de segurança da informação.',
      },
      {
        autores: 'OWASP Foundation',
        titulo: 'OWASP Top 10',
        tipo: 'guia',
        uso: 'As falhas de segurança mais comuns em aplicações web.',
      },
    ],
  },
  pn_socioamb: {
    metodo: 'Critérios ESG e ODS',
    comoAplica: 'Relaciona o negócio aos impactos ambientais, sociais e de governança e aos ODS a que ele contribui.',
    referencias: [
      {
        autores: 'Organização das Nações Unidas',
        titulo: 'Transformando nosso mundo: a Agenda 2030 para o Desenvolvimento Sustentável',
        ano: 2015,
        tipo: 'guia',
        uso: 'Os 17 Objetivos de Desenvolvimento Sustentável.',
      },
      {
        autores: 'John Elkington',
        titulo: 'Canibais com garfo e faca',
        ano: 1997,
        tipo: 'livro',
        uso: 'O tripé da sustentabilidade: econômico, social e ambiental.',
      },
    ],
  },
  pn_financeiro: {
    metodo: 'Projeções, viabilidade e valuation',
    comoAplica:
      'Projeta resultado e caixa, calcula indicadores e viabilidade (VPL, TIR, payback) e estima o valor da empresa. Todas as contas são determinísticas, sem IA.',
    referencias: [
      {
        autores: 'Jonathan Berk e Peter DeMarzo',
        titulo: 'Finanças empresariais',
        tipo: 'livro',
        uso: 'VPL, TIR, fluxo de caixa descontado e custo de capital.',
      },
      {
        autores: 'Aswath Damodaran',
        titulo: 'Avaliação de investimentos',
        tipo: 'livro',
        uso: 'Métodos de valuation e taxas de desconto.',
      },
      {
        autores: 'João Kepler',
        titulo: 'Smart Money',
        ano: 2018,
        tipo: 'livro',
        uso: 'O que o investidor-anjo observa nos números de uma startup.',
      },
    ],
    dica: 'Os números do plano são projeções e não substituem a contabilidade da empresa.',
  },
  pn_risco: {
    metodo: 'Matriz GUT',
    comoAplica: 'Prioriza cada risco por gravidade, urgência e tendência (1 a 5) e associa uma resposta a ele.',
    referencias: [
      {
        autores: 'Charles H. Kepner e Benjamin B. Tregoe',
        titulo: 'O administrador racional',
        ano: 1965,
        tipo: 'livro',
        uso: 'Análise de problemas e prioridades que deu origem à matriz GUT.',
      },
      {
        autores: 'ABNT',
        titulo: 'NBR ISO 31000 — Gestão de riscos: diretrizes',
        ano: 2018,
        tipo: 'norma',
        uso: 'Identificar, analisar, tratar e monitorar riscos.',
      },
    ],
  },
  pmf: {
    metodo: 'Teste de Sean Ellis + retenção por coorte + NPS',
    comoAplica:
      'Mede o ajuste ao mercado por três sinais: quantos usuários ficariam muito decepcionados sem o produto, quantos continuam usando e quantos o recomendariam.',
    referencias: [
      {
        autores: 'Sean Ellis e Morgan Brown',
        titulo: 'Hacking Growth: a estratégia de marketing inovadora das empresas de crescimento mais rápido',
        ano: 2017,
        tipo: 'livro',
        uso: 'A pergunta "quão decepcionado você ficaria" e o limiar de 40%.',
      },
      {
        autores: 'Rahul Vohra',
        titulo: 'How Superhuman Built an Engine to Find Product/Market Fit (First Round Review)',
        ano: 2018,
        tipo: 'artigo',
        uso: 'Como usar a pesquisa de Ellis por segmento para melhorar o ajuste.',
      },
      {
        autores: 'Frederick F. Reichheld',
        titulo: 'The One Number You Need to Grow (Harvard Business Review)',
        ano: 2003,
        tipo: 'artigo',
        uso: 'O Net Promoter Score (NPS).',
      },
    ],
  },
  pitch: {
    metodo: 'Pitch deck e apresentação',
    comoAplica: 'Monta os slides a partir do que o projeto já respondeu; a fala e o ensaio ficam com a equipe.',
    referencias: [
      {
        autores: 'Carmine Gallo',
        titulo: 'TED: falar, convencer, emocionar',
        ano: 2014,
        tipo: 'livro',
        uso: 'Emoção, novidade e memória numa apresentação curta.',
      },
      {
        autores: 'Chris Anderson',
        titulo: 'TED Talks: o guia oficial do TED para falar em público',
        ano: 2016,
        tipo: 'livro',
        uso: 'Um fio condutor só, construído em torno de uma ideia.',
      },
      {
        autores: 'Guy Kawasaki',
        titulo: 'A arte do começo',
        ano: 2004,
        tipo: 'livro',
        uso: 'A regra 10/20/30: dez slides, vinte minutos, fonte de trinta pontos.',
      },
    ],
  },
};

const TIPO_ROTULO: Record<TipoReferencia, string> = {
  livro: 'Livro',
  artigo: 'Artigo',
  norma: 'Norma',
  lei: 'Lei',
  guia: 'Guia',
};

export function metodologiaDe(moduloId: string): Metodologia | undefined {
  return METODOLOGIAS[moduloId];
}

export function rotuloTipo(tipo: TipoReferencia): string {
  return TIPO_ROTULO[tipo];
}

/** "Autores. Título (ano)." — formato curto, sem pretensão de norma bibliográfica. */
export function formatarReferencia(r: Referencia): string {
  return `${r.autores}. ${r.titulo}${r.ano ? ` (${r.ano})` : ''}.`;
}

/** Texto da última etapa da trilha, no formato de lista que o painel da trilha já exibe. */
export function textoReferenciasTrilha(m: Metodologia): string {
  const linhas = [
    `Método: ${m.metodo}.`,
    m.comoAplica,
    '',
    ...m.referencias.map((r) => `- ${rotuloTipo(r.tipo)}: ${formatarReferencia(r)} ${r.uso}`),
  ];
  if (m.dica) linhas.push('', `Dica: ${m.dica}`);
  return linhas.join('\n');
}
