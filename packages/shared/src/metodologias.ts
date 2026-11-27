/**
 * Metodologia e referências de cada módulo.
 *
 * Fonte única: o cabeçalho do módulo mostra o método e a lista de referências, e a última
 * etapa da trilha ("Metodologia e referências") é montada a partir daqui. A plataforma não
 * alega método próprio: cada módulo aplica um método conhecido e diz de onde ele vem.
 *
 * Só entram obras que existem e que o módulo de fato aplica. Títulos em português quando a
 * edição brasileira foi conferida; o ano é o da edição original. O link só aparece quando a obra
 * é de acesso livre em fonte oficial (Planalto, órgãos públicos, ONU, OCDE, o próprio autor).
 */

export type TipoReferencia = 'livro' | 'artigo' | 'norma' | 'lei' | 'guia';

export interface Referencia {
  autores: string;
  titulo: string;
  ano?: number;
  tipo: TipoReferencia;
  /** O que o módulo usa dessa obra, em uma frase. */
  uso: string;
  /** Só para obras de acesso livre e oficial (leis, guias públicos, artigos abertos). */
  url?: string;
  /** Bibliografia complementar; sem a marca, a obra é da bibliografia básica do módulo. */
  complementar?: boolean;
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
  autores: 'Cláudio Afrânio Rosa (SEBRAE)',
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
  url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
};

const PORTER_ESTRATEGIA: Referencia = {
  autores: 'Michael E. Porter',
  titulo: 'Estratégia competitiva',
  ano: 1980,
  tipo: 'livro',
  uso: 'As cinco forças competitivas para ler o setor: rivais, entrantes, substitutos, fornecedores e clientes.',
};

const KIM_MAUBORGNE: Referencia = {
  autores: 'W. Chan Kim e Renée Mauborgne',
  titulo: 'A estratégia do oceano azul',
  ano: 2005,
  tipo: 'livro',
  uso: 'Curva de valor: o que eliminar, reduzir, elevar e criar em relação aos concorrentes.',
};

const MARCO_LEGAL: Referencia = {
  autores: 'Brasil',
  titulo: 'Lei Complementar nº 182/2021 — Marco Legal das Startups',
  ano: 2021,
  tipo: 'lei',
  uso: 'Enquadramento de startup, investidor-anjo, instrumentos de aporte e ambiente regulatório experimental.',
  url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp182.htm',
};

export const METODOLOGIAS: Record<string, Metodologia> = {
  ideacao: {
    metodo: 'Problema, público e solução · Value Proposition Design',
    comoAplica:
      'Parte do problema e de quem o sente antes de chegar à solução, e termina numa oferta de valor que liga uma à outra.',
    referencias: [
      {
        autores: 'Alexander Osterwalder, Yves Pigneur, Greg Bernarda e Alan Smith',
        titulo: 'Value Proposition Design',
        ano: 2014,
        tipo: 'livro',
        uso: 'Tarefas, dores e ganhos do cliente, e o encaixe com a oferta de valor.',
      },
      {
        autores: 'Clayton M. Christensen, Taddy Hall, Karen Dillon e David S. Duncan',
        titulo: 'Muito além da sorte',
        ano: 2016,
        tipo: 'livro',
        uso: 'Teoria dos "trabalhos a serem feitos" (jobs to be done) para descrever o problema.',
        complementar: true,
      },
      {
        autores: 'Tim Brown',
        titulo: 'Design Thinking',
        ano: 2009,
        tipo: 'livro',
        uso: 'Empatia, definição do problema, ideação e protótipo centrados nas pessoas.',
      },
      {
        autores: 'Theodore Levitt',
        titulo: 'Marketing Myopia (Harvard Business Review)',
        ano: 1960,
        tipo: 'artigo',
        uso: 'Definir o negócio pela necessidade do cliente, não pelo produto.',
        complementar: true,
      },
      {
        autores: 'Bill Aulet',
        titulo: 'Disciplined Entrepreneurship: 24 Steps to a Successful Startup',
        ano: 2013,
        tipo: 'livro',
        uso: 'Escolher um mercado inicial e descrever o usuário final antes de definir o produto.',
        complementar: true,
      },
      {
        autores: 'Saras D. Sarasvathy',
        titulo: 'Causation and Effectuation (Academy of Management Review, v. 26, n. 2)',
        ano: 2001,
        tipo: 'artigo',
        uso: 'Começar pelos meios que o fundador já tem: quem ele é, o que sabe e quem conhece.',
        complementar: true,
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
        complementar: true,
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
      {
        autores: 'Henry Mintzberg, Bruce Ahlstrand e Joseph Lampel',
        titulo: 'Safári de estratégia',
        ano: 1998,
        tipo: 'livro',
        uso: 'A escola do design, de onde vem a análise FOFA, e seus limites frente às outras escolas.',
        complementar: true,
      },
      {
        ...PORTER_ESTRATEGIA,
        uso: 'As cinco forças competitivas para levantar oportunidades e ameaças do setor.',
      },
      {
        autores: 'Jay B. Barney e William S. Hesterly',
        titulo: 'Administração estratégica e vantagem competitiva',
        tipo: 'livro',
        uso: 'Recursos valiosos, raros e difíceis de imitar (VRIO): quando uma força é de fato vantagem.',
      },
      { ...KIM_MAUBORGNE, complementar: true },
    ],
  },
  inovacao: {
    metodo: 'Manual de Oslo + Três Horizontes',
    comoAplica:
      'Classifica a inovação pelo tipo (produto ou processo de negócio) e pelo grau de novidade, e distribui as iniciativas entre o negócio atual, o que está emergindo e as apostas de longo prazo.',
    referencias: [
      {
        autores: 'OCDE e Eurostat',
        titulo: 'Manual de Oslo, 4ª edição (tradução da FINEP)',
        ano: 2018,
        tipo: 'guia',
        uso: 'Definição e tipos de inovação usados por governos e agências de fomento.',
        url: 'https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/indicadores/paginas/referencias/manuais-de-referencia/arquivos/ocde_manualoslo4_2018_pt.pdf',
      },
      {
        autores: 'Brasil',
        titulo: 'Lei nº 10.973/2004 — Lei de Inovação',
        ano: 2004,
        tipo: 'lei',
        uso: 'Parcerias entre empresas e instituições de ciência e tecnologia (ICTs), como universidades e incubadoras.',
        url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l10.973.htm',
        complementar: true,
      },
      {
        autores: 'Joseph A. Schumpeter',
        titulo: 'Teoria do desenvolvimento econômico',
        ano: 1911,
        tipo: 'livro',
        uso: 'A inovação como motor do desenvolvimento: novas combinações de produtos, métodos, mercados e formas de organização.',
        complementar: true,
      },
      {
        autores: 'Clayton M. Christensen',
        titulo: 'O dilema da inovação',
        ano: 1997,
        tipo: 'livro',
        uso: 'Inovação incremental (de sustentação) e inovação disruptiva.',
        complementar: true,
      },
      {
        autores: 'Joe Tidd, John Bessant e Keith Pavitt',
        titulo: 'Gestão da inovação',
        tipo: 'livro',
        uso: 'Inovação como processo gerenciável: buscar, selecionar, implementar e capturar valor.',
      },
      {
        autores: 'Henry Chesbrough',
        titulo: 'Inovação aberta',
        ano: 2003,
        tipo: 'livro',
        uso: 'Inovar com parceiros de fora: universidades, startups, clientes e fornecedores.',
        complementar: true,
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
        complementar: true,
      },
    ],
  },
  gerenciais: {
    metodo: 'Seis gestões do negócio com os blocos do Business Model Canvas (Osterwalder)',
    comoAplica: 'Organiza o modelo de negócio em seis gestões (mercadológica, da produção, de pessoas, da tecnologia, socioambiental e financeira). Dentro delas ficam os blocos do Business Model Canvas, que descrevem como o negócio cria, entrega e captura valor. Cada gestão é aprofundada num capítulo do Planejamento.',
    referencias: [
      OSTERWALDER_BMG,
      {
        autores: 'Ash Maurya',
        titulo: 'Comece sua startup enxuta',
        ano: 2012,
        tipo: 'livro',
        uso: 'Tratar cada bloco como hipótese a validar.',
      },
    ],
  },
  kpi: {
    metodo: 'Métricas acionáveis e viabilidade inicial',
    comoAplica:
      'Resume o negócio em quatro números: investimento inicial, custos e margem, faturamento esperado e uma métrica principal acionável, com meta. O ponto de equilíbrio e o prazo de retorno são calculados no Plano financeiro.',
    referencias: [
      {
        autores: 'Alistair Croll e Benjamin Yoskovitz',
        titulo: 'Lean Analytics',
        ano: 2013,
        tipo: 'livro',
        uso: 'Qual métrica importa em cada estágio e tipo de negócio.',
      },
      {
        autores: 'Robert S. Kaplan e David P. Norton',
        titulo: 'A estratégia em ação: balanced scorecard',
        ano: 1996,
        tipo: 'livro',
        uso: 'Indicadores ligados à estratégia em quatro perspectivas: financeira, clientes, processos e aprendizado.',
        complementar: true,
      },
      {
        autores: 'Sunil Gupta e Donald R. Lehmann',
        titulo: 'Managing Customers as Investments',
        ano: 2005,
        tipo: 'livro',
        uso: 'Valor do cliente ao longo do tempo (LTV) comparado ao custo de conquistá-lo.',
        complementar: true,
      },
      {
        autores: 'Charles T. Horngren, Srikant M. Datar e Madhav V. Rajan',
        titulo: 'Contabilidade de custos: uma abordagem gerencial',
        tipo: 'livro',
        uso: 'Margem de contribuição e ponto de equilíbrio.',
      },
      {
        autores: 'David Skok',
        titulo: 'SaaS Metrics 2.0: a guide to measuring and improving what matters',
        tipo: 'artigo',
        uso: 'Relação LTV/CAC e meses para recuperar o CAC (leitura da disciplina New Enterprises, do MIT).',
        url: 'https://www.forentrepreneurs.com/saas-metrics-2/',
        complementar: true,
      },
      RIES,
    ],
  },
  canvas: {
    metodo: 'Síntese integrada do modelo',
    comoAplica:
      'O aluno escreve o briefing do negócio com base nos seis módulos anteriores e confere a coerência entre problema, público, oferta e modelo de negócio. A IA só aponta incoerências e lacunas; não redige o briefing.',
    referencias: [
      OSTERWALDER_BMG,
      {
        autores: 'Richard P. Rumelt',
        titulo: 'Estratégia boa, estratégia ruim',
        ano: 2011,
        tipo: 'livro',
        uso: 'Uma estratégia tem diagnóstico, diretriz e ações coerentes entre si, o que a síntese verifica.',
      },
      BLANK_DORF,
    ],
  },
  hipoteses: {
    metodo: 'Hipóteses testáveis e experimentos',
    comoAplica:
      'Cada suposição vira uma hipótese com critério de sucesso, um experimento e a evidência que a confirma ou derruba.',
    referencias: [
      {
        autores: 'David J. Bland e Alexander Osterwalder',
        titulo: 'Testing Business Ideas: testando ideias de negócios',
        ano: 2019,
        tipo: 'livro',
        uso: 'Hipóteses de desejabilidade, viabilidade e praticabilidade, e a escolha do experimento.',
      },
      RIES,
      BLANK_DORF,
      {
        autores: 'Steve Blank',
        titulo: 'Why the Lean Start-Up Changes Everything (Harvard Business Review)',
        ano: 2013,
        tipo: 'artigo',
        uso: 'Por que testar hipóteses com clientes em vez de executar um plano fechado.',
        complementar: true,
      },
    ],
  },
  mercado: {
    metodo: 'Pesquisa de mercado e TAM / SAM / SOM',
    comoAplica:
      'Dimensiona o mercado de cima para baixo e de baixo para cima, e registra entrevistas sem dados pessoais dos entrevistados.',
    referencias: [
      {
        autores: 'Naresh K. Malhotra',
        titulo: 'Pesquisa de marketing: uma orientação aplicada',
        tipo: 'livro',
        uso: 'Planejamento da pesquisa, amostra, roteiro de entrevista e análise dos dados.',
      },
      BLANK_DORF,
      KOTLER_KELLER,
      {
        autores: 'Giff Constable e Frank Rimalovski',
        titulo: 'Talking to Humans',
        ano: 2014,
        tipo: 'livro',
        uso: 'Quem entrevistar, como chegar até a pessoa e como registrar o que se aprendeu (texto das disciplinas Lean LaunchPad de Stanford e NYU).',
        url: 'https://www.talkingtohumans.com/',
        complementar: true,
      },
    ],
  },
  pn_sumario: {
    metodo: 'Sumário executivo',
    comoAplica: 'Resume o plano em uma página: problema, solução, mercado, modelo, equipe e o que se pede.',
    referencias: [
      SEBRAE_PN,
      DORNELAS,
      {
        autores: 'José Dornelas, Jeffry Timmons e Stephen Spinelli',
        titulo: 'Criação de novos negócios',
        tipo: 'livro',
        uso: 'O processo empreendedor: oportunidade, recursos e equipe.',
        complementar: true,
      },
    ],
  },
  pn_empresa: {
    metodo: 'Estrutura jurídica e societária',
    comoAplica: 'Registra forma jurídica, enquadramento tributário, sócios e localização.',
    referencias: [
      MARCO_LEGAL,
      {
        autores: 'Brasil',
        titulo: 'Lei Complementar nº 167/2019 — Inova Simples (art. 65-A da LC 123/2006)',
        ano: 2019,
        tipo: 'lei',
        uso: 'Abertura e fechamento simplificados para startups, com sede permitida em instituição de ensino, incubadora, empresa júnior ou coworking.',
        url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp167.htm',
      },
      {
        autores: 'Brasil',
        titulo: 'Lei Complementar nº 123/2006 — Estatuto da Microempresa e da Empresa de Pequeno Porte',
        ano: 2006,
        tipo: 'lei',
        uso: 'Porte da empresa, MEI e regime do Simples Nacional.',
        url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm',
        complementar: true,
      },
      SEBRAE_PN,
      { ...DORNELAS, complementar: true },
    ],
    dica: 'Para escolher entre Inova Simples, MEI, Simples Nacional ou outro regime, consulte um contador.',
  },
  pn_produtos: {
    metodo: 'Portfólio e ciclo de vida',
    comoAplica:
      'Descreve cada produto ou serviço, o estágio em que está e como ele se protege (marca, patente, software ou segredo).',
    referencias: [
      KOTLER_KELLER,
      {
        autores: 'H. Igor Ansoff',
        titulo: 'Strategies for Diversification (Harvard Business Review)',
        ano: 1957,
        tipo: 'artigo',
        uso: 'A matriz produto-mercado: penetração, desenvolvimento de produto, de mercado e diversificação.',
        complementar: true,
      },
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
        url: 'https://www.planalto.gov.br/ccivil_03/leis/l9279.htm',
      },
      {
        autores: 'Brasil',
        titulo: 'Lei nº 9.609/1998 — Lei do Software',
        ano: 1998,
        tipo: 'lei',
        uso: 'Proteção do programa de computador por direito autoral e registro opcional no INPI.',
        url: 'https://www.planalto.gov.br/ccivil_03/leis/l9609.htm',
        complementar: true,
      },
    ],
  },
  pn_mercado: {
    metodo: 'TAM / SAM / SOM',
    comoAplica:
      'Mercado total, a parte que o negócio consegue atender e a fatia que pretende conquistar, com as fontes de cada número.',
    referencias: [
      BLANK_DORF,
      KOTLER_KELLER,
      { ...PORTER_ESTRATEGIA, complementar: true },
      { ...KIM_MAUBORGNE, complementar: true },
      {
        autores: 'Everett M. Rogers',
        titulo: 'Diffusion of Innovations',
        ano: 1962,
        tipo: 'livro',
        uso: 'Curva de adoção: inovadores, adotantes iniciais, maioria e retardatários.',
        complementar: true,
      },
    ],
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
        url: 'https://www.slideshare.net/slideshow/startup-metrics-for-pirates-presentation/629833',
      },
      {
        autores: 'Gabriel Weinberg e Justin Mares',
        titulo: 'Tração',
        ano: 2015,
        tipo: 'livro',
        uso: 'Os canais de aquisição e como testá-los um a um.',
        complementar: true,
      },
      {
        autores: 'Philip Kotler, Hermawan Kartajaya e Iwan Setiawan',
        titulo: 'Marketing 4.0: do tradicional ao digital',
        ano: 2016,
        tipo: 'livro',
        uso: 'O caminho do cliente e o papel da recomendação.',
      },
      {
        autores: 'E. Jerome McCarthy',
        titulo: 'Basic Marketing: a managerial approach',
        ano: 1960,
        tipo: 'livro',
        uso: 'O composto de marketing (4 Ps): produto, preço, praça e promoção.',
      },
      {
        autores: 'Valarie A. Zeithaml, Mary Jo Bitner e Dwayne D. Gremler',
        titulo: 'Marketing de serviços',
        tipo: 'livro',
        uso: 'O composto ampliado para serviços (pessoas, processos e evidência física) e a qualidade percebida.',
        complementar: true,
      },
      {
        autores: 'Al Ries e Jack Trout',
        titulo: 'Posicionamento: a batalha por sua mente',
        ano: 1981,
        tipo: 'livro',
        uso: 'Ocupar uma posição clara na mente do cliente frente aos concorrentes.',
        complementar: true,
      },
      {
        autores: 'David A. Aaker',
        titulo: 'Construindo marcas fortes',
        ano: 1996,
        tipo: 'livro',
        uso: 'Identidade e valor da marca.',
        complementar: true,
      },
      {
        autores: 'Geoffrey A. Moore',
        titulo: 'Crossing the Chasm',
        ano: 1991,
        tipo: 'livro',
        uso: 'A travessia dos primeiros entusiastas para o mercado principal, começando por um nicho.',
        complementar: true,
      },
    ],
  },
  pn_operacional: {
    metodo: 'Cadeia de valor',
    comoAplica:
      'Descreve as atividades que entregam o produto ou o serviço, onde está o gargalo e como a equipe executa.',
    referencias: [
      {
        autores: 'Nigel Slack, Stuart Chambers e Robert Johnston',
        titulo: 'Administração da produção',
        tipo: 'livro',
        uso: 'Processos, capacidade, qualidade e operações de produtos e de serviços.',
      },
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
        complementar: true,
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
        autores: 'ANPD e CERT.br',
        titulo: 'Guia orientativo: segurança da informação para agentes de tratamento de pequeno porte',
        ano: 2021,
        tipo: 'guia',
        uso: 'Medidas administrativas e técnicas de segurança ao alcance de startups e pequenas empresas.',
        url: 'https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/guia-vf.pdf',
      },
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
        url: 'https://owasp.org/Top10/',
        complementar: true,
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
        url: 'https://brasil.un.org/sites/default/files/2020-09/agenda2030-pt-br.pdf',
      },
      {
        autores: 'John Elkington',
        titulo: 'Cannibals with Forks: the triple bottom line of 21st century business',
        ano: 1997,
        tipo: 'livro',
        uso: 'O tripé da sustentabilidade: econômico, social e ambiental.',
      },
      {
        autores: 'Global Reporting Initiative (GRI)',
        titulo: 'Normas GRI de relato de sustentabilidade',
        tipo: 'norma',
        uso: 'Indicadores para relatar impactos econômicos, sociais e ambientais.',
        url: 'https://www.globalreporting.org/standards/',
        complementar: true,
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
        autores: 'Alexandre Assaf Neto',
        titulo: 'Finanças corporativas e valor',
        tipo: 'livro',
        uso: 'Indicadores de desempenho, custo de capital e criação de valor no contexto brasileiro.',
      },
      {
        autores: 'Stephen A. Ross, Randolph W. Westerfield e Bradford D. Jordan',
        titulo: 'Fundamentos de administração financeira',
        tipo: 'livro',
        uso: 'Fluxo de caixa, orçamento de capital e análise de demonstrativos.',
        complementar: true,
      },
      {
        autores: 'Charles T. Horngren, Srikant M. Datar e Madhav V. Rajan',
        titulo: 'Contabilidade de custos: uma abordagem gerencial',
        tipo: 'livro',
        uso: 'Margem de contribuição e ponto de equilíbrio.',
        complementar: true,
      },
            { ...MARCO_LEGAL, complementar: true },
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
        titulo: 'Hacking Growth',
        ano: 2017,
        tipo: 'livro',
        uso: 'A pergunta "quão decepcionado você ficaria" e o limiar de 40%.',
      },
      {
        autores: 'Marc Andreessen',
        titulo: 'The only thing that matters (The Pmarca Guide to Startups, parte 4)',
        ano: 2007,
        tipo: 'artigo',
        uso: 'O texto que popularizou a expressão "ajuste produto-mercado".',
        url: 'https://pmarchive.com/guide_to_startups_part4.html',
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
    comoAplica: 'Monta os slides e o roteiro a partir do que o projeto já respondeu, usando como tração só as evidências registradas (entrevistas, hipóteses validadas, pivôs, métrica principal). Mostra o que a banca vai perguntar e ainda não tem resposta; o ensaio, com cronômetro, e a avaliação ficam com a equipe e a banca.',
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
        titulo: 'A arte do começo (edição revista: A arte do começo 2.0)',
        ano: 2004,
        tipo: 'livro',
        uso: 'A regra 10/20/30: dez slides, vinte minutos, fonte de trinta pontos.',
      },
      {
        autores: 'Robert B. Cialdini',
        titulo: 'As armas da persuasão',
        ano: 1984,
        tipo: 'livro',
        uso: 'Princípios de influência, como prova social e autoridade, usados com ética na apresentação.',
        complementar: true,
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
/** Separa a bibliografia básica da complementar, mantendo a ordem do catálogo. */
export function bibliografia(m: Metodologia): { basica: Referencia[]; complementar: Referencia[] } {
  return {
    basica: m.referencias.filter((r) => !r.complementar),
    complementar: m.referencias.filter((r) => r.complementar),
  };
}

export function textoReferenciasTrilha(m: Metodologia): string {
  const linha = (r: Referencia) =>
    `- ${rotuloTipo(r.tipo)}: ${formatarReferencia(r)} ${r.uso}${r.url ? ` Acesso livre: ${r.url}` : ''}`;
  const { basica, complementar } = bibliografia(m);
  const linhas = [`Método: ${m.metodo}.`, m.comoAplica, '', 'Bibliografia básica:', ...basica.map(linha)];
  if (complementar.length) linhas.push('', 'Bibliografia complementar:', ...complementar.map(linha));
  if (m.dica) linhas.push('', `Dica: ${m.dica}`);
  return linhas.join('\n');
}
