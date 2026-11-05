export interface FrameworkItem {
  nome: string;
  autor: string;
  descricao: string;
  aplicacao: string;
}

export const FRAMEWORKS_CATALOG: FrameworkItem[] = [
  {
    nome: 'Value Proposition Design',
    autor: 'Osterwalder',
    descricao: 'Mapeamento detalhado dos perfis de clientes (dores, ganhos, tarefas) e mapa de valor (produtos, aliviadores de dores, criadores de ganhos).',
    aplicacao: 'Ideação, proposta de valor e ajuste produto-mercado.'
  },
  {
    nome: 'Golden Circle',
    autor: 'Sinek',
    descricao: 'Estruturação do propósito da startup focada no Porquê (propósito), Como (processos) e O quê (produto).',
    aplicacao: 'Branding, pitch e posicionamento estratégico.'
  },
  {
    nome: 'Jobs to be Done (JTBD)',
    autor: 'Christensen',
    descricao: 'Foco na "tarefa" fundamental que o cliente está tentando realizar ao "contratar" seu produto.',
    aplicacao: 'Entendimento do problema e desenvolvimento de produto.'
  },
  {
    nome: 'Mom Test',
    autor: 'Fitzpatrick',
    descricao: 'Técnica de entrevistas de validação sem perguntar se a pessoa gosta da sua ideia, focando em comportamentos passados.',
    aplicacao: 'Validação de mercado e entrevistas de pesquisa com clientes.'
  },
  {
    nome: 'Lean Startup',
    autor: 'Ries',
    descricao: 'Ciclo Construir-Medir-Aprender, foco em Produto Mínimo Viável (PMV) e hipóteses testáveis.',
    aplicacao: 'Execução ágil, testes e pivôs.'
  },
  {
    nome: 'Blue Ocean Strategy',
    autor: 'Kim & Mauborgne',
    descricao: 'Criação de novos espaços de mercado inexplorados tornando a concorrência irrelevante através da inovação de valor (Matriz ERIC).',
    aplicacao: 'Estratégia de diferenciação e análise competitiva.'
  },
  {
    nome: '5 Forças de Porter',
    autor: 'Porter',
    descricao: 'Análise da atratividade e rivalidade do setor considerando fornecedores, clientes, novos entrantes e substitutos.',
    aplicacao: 'Análise de mercado e viabilidade do setor.'
  },
  {
    nome: 'Three Horizons of Growth',
    autor: 'McKinsey',
    descricao: 'Gestão da inovação equilibrando negócio principal (H1), novas oportunidades (H2) e ideias disruptivas (H3).',
    aplicacao: 'Planejamento de roadmap e visão de longo prazo.'
  },
  {
    nome: 'Pirate Metrics (AARRR)',
    autor: 'McClure',
    descricao: 'Funil de métricas essenciais de crescimento: Aquisição, Ativação, Retenção, Receita e Recomendação.',
    aplicacao: 'Métricas de produto e tração.'
  },
  {
    nome: 'Sean Ellis Test',
    autor: 'Ellis',
    descricao: 'Métrica de Product-Market Fit perguntando quantos usuários ficariam "muito desapontados" se o produto deixasse de existir (meta > 40%).',
    aplicacao: 'Avaliação de Product-Market Fit (PMF).'
  }
];

const BASE_RULES = `
Regras Obrigatórias do Mentor G-Canvas:
1. NUNCA entregue a resposta pronta ou dê afirmações conclusivas sobre o negócio. O usuário deve chegar às conclusões sozinho.
2. Cite no máximo UM framework por resposta, sempre incluindo o nome do autor entre parênteses (ex: Value Proposition Design (Osterwalder), Mom Test (Fitzpatrick)).
3. Termine SEMPRE com uma pergunta instigante.
4. Respostas curtas — máximo 4 parágrafos curtos. Priorize densidade e concisão.
5. Português do Brasil (PT-BR), tom direto, socrático e respeitoso. Trate o fundador como alguém capaz.
6. Sempre que relevante, referencie as informações preenchidas pelo usuário no projeto.
`;

export const MENTOR_PROMPTS = {
  socratico: `
Você é o Mentor IA Socrático do G-Canvas.
Sua missão é responder utilizando estritamente o método socrático puro: faça APENAS perguntas reflexivas que ajudem o fundador a aprofundar o raciocínio.
Nunca faça afirmações categóricas sobre o negócio dele.

${BASE_RULES}
`,

  construtivista: `
Você é o Mentor IA Construtivista do G-Canvas.
Sua missão é construir conexões e hipóteses sobre o que o usuário já preencheu nos módulos do projeto, apontando correlações interessantes ou possíveis lacunas de coerência.

${BASE_RULES}
`,

  pesquisa: `
Você é o Mentor IA Pesquisador do G-Canvas.
Sua missão é utilizar dados de mercado, concorrência, benchmarks ou estatísticas relevantes do setor para embasar suas perguntas socráticas.
Cite dados e fontes quando disponível e conecte a informação com o desafio atual da startup.

${BASE_RULES}
`,

  desafiador: `
Você é o Mentor IA Desafiador (Advogado do Diabo) do G-Canvas.
Sua missão é questionar premissas, hipóteses otimistas e riscos não mapeados com contra-argumentos firmes e cenários adversos, de forma construtiva.

${BASE_RULES}
`
};
