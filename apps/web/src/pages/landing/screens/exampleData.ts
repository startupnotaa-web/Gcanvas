/**
 * Conteúdo de exemplo das réplicas de tela (projeto fictício "Cozinha Coletiva").
 *
 * Rótulos, dicas, perguntas de aprofundamento, frameworks e textos de apoio vêm
 * do código do app (apps/web/src/pages/canvas, pn, pitch e Diagnostico.tsx).
 * Os textos preenchidos pelo "aluno" e as respostas da IA são ilustrativos.
 */

export type ModuleField = {
  label: string;
  hint: string;
  /** Texto que o aluno "escreveu" (exemplo). */
  value: string;
  /** Pergunta de aprofundamento exibida pelo app abaixo do campo. */
  deepen: string;
};

export type ModuleScreenData = {
  /** Trecho final do caminho: "gcanvas / Cozinha Coletiva / {path}". */
  path: string;
  name: string;
  framework: string;
  banner: string;
  pct: number;
  fields: ModuleField[];
};

export const PROJECT_NAME = 'Cozinha Coletiva';

export const ideacaoModule: ModuleScreenData = {
  path: 'Ideação',
  name: 'Ideação',
  framework: 'Value Proposition Design (Osterwalder)',
  banner:
    'A oferta de valor não é o que você vende — é a dor que você alivia ou o ganho que você cria. Descreva pela ótica do cliente, nunca pela do produto.',
  pct: 100,
  fields: [
    {
      label: 'O que motivou a criação do seu negócio agora?',
      hint: 'Que problema no mundo real, mudança de comportamento ou tecnologia nova abriu espaço para a sua empresa?',
      value:
        'Os campi novos ainda não têm restaurante universitário, e os estudantes comem mal ou gastam demais no almoço.',
      deepen: 'Esse problema é uma dor urgente ou apenas um incômodo para o cliente?',
    },
    {
      label: 'Qual é a promessa principal que a sua empresa faz ao cliente?',
      hint: 'Se um cliente fosse explicar o que você faz em 10 segundos, o que ele diria? Foque no benefício real, não nas funcionalidades do produto.',
      value: 'Marmita saudável, entregue no campus, pelo preço do restaurante universitário.',
      deepen: 'Se o seu produto sumisse amanhã, quem sentiria mais falta e por quê?',
    },
  ],
};

export const avaliacaoModule: ModuleScreenData = {
  path: 'Avaliação Estratégica',
  name: 'Avaliação Estratégica',
  framework: 'Análise FOFA',
  banner:
    'A FOFA sozinha é inventário. O valor está no cruzamento: como usar forças para capturar oportunidades e como corrigir fraquezas antes que as ameaças as explorem.',
  pct: 50,
  fields: [
    {
      label: 'O que a sua empresa faz muito bem e melhor que a concorrência?',
      hint: 'Quais são os seus pontos fortes internos? Podem ser talentos do time, uma tecnologia própria ou uma base de clientes fiel.',
      value: 'Parceria com o curso de Nutrição, que valida o cardápio e cede a cozinha-escola.',
      deepen: 'Os seus clientes concordam que essas são as suas forças ou é apenas uma percepção sua?',
    },
    {
      label: 'Onde a sua empresa tem mais dificuldade hoje?',
      hint: 'Seja brutalmente honesto: o que falta na sua equipe, na sua estrutura ou no seu produto? Onde vocês perdem para os concorrentes?',
      value: 'Ninguém no time tem experiência em logística de entrega.',
      deepen: 'Qual dessas fraquezas é a mais perigosa e pode matar o seu negócio nos próximos 6 meses?',
    },
  ],
};

export const mercadoModule: ModuleScreenData = {
  path: 'Plano de Negócios / Análise de Mercado',
  name: 'Análise de Mercado',
  framework: 'TAM / SAM / SOM',
  banner:
    'O mercado é o ecossistema onde você opera. Defina o tamanho da oportunidade e analise profundamente os concorrentes e o perfil do cliente ideal.',
  pct: 50,
  fields: [
    {
      label: 'Perfil do Cliente (Persona)',
      hint: 'Quem é o cliente ideal? Dados demográficos e comportamentais.',
      value: 'Estudante de graduação que mora perto do campus e almoça fora de casa todos os dias.',
      deepen: '',
    },
    {
      label: 'Análise da Concorrência',
      hint: 'Quem são os concorrentes diretos e indiretos?',
      value: 'Lanchonetes do entorno e aplicativos de entrega, ambos mais caros que o restaurante universitário.',
      deepen: '',
    },
  ],
};

export const diagnosticData = {
  title: 'Visão Geral do Negócio',
  alertas: [
    'A entrega dentro do campus depende de autorização da universidade e ainda não foi validada.',
    'Não há evidência de que os estudantes pagariam mais do que o preço do restaurante universitário.',
  ],
  pontosFortes: [
    'O problema está descrito do ponto de vista do cliente, não do produto.',
    'A parceria com Nutrição dá credibilidade ao cardápio.',
  ],
  recomendacoes: [
    'Converse com estudantes de pelo menos dois cursos antes de fechar o preço.',
    'Peça à coordenação uma carta de apoio para usar a cozinha-escola.',
  ],
};

export const pitchData = {
  formato: 'Sequoia Capital',
  slidesCount: 12,
  score: 58,
  elevatorPitch:
    'A Cozinha Coletiva entrega marmitas saudáveis, pelo preço do restaurante universitário, para estudantes de campi que ainda não têm um.',
  dimensoes: [
    { nome: 'clareza', valor: 80 },
    { nome: 'mercado', valor: 60 },
    { nome: 'tração', valor: 20 },
    { nome: 'defensabilidade', valor: 40 },
    { nome: 'time', valor: 70 },
  ],
  gaps: ['Faltam dados de demanda: quantos estudantes pagariam pelo serviço, e quanto?'],
  slides: [
    {
      numero: 1,
      titulo: 'O problema',
      bullets: [
        'Campi novos não têm restaurante universitário.',
        'A alternativa mais próxima custa mais do que cabe no orçamento do estudante.',
      ],
      notas: 'Comece com uma cena: o horário do almoço em um campus sem restaurante.',
      critica: 'Falta um dado concreto sobre quantos estudantes vivem essa situação.',
    },
    {
      numero: 2,
      titulo: 'A solução',
      bullets: [
        'Marmitas saudáveis, preparadas na cozinha-escola.',
        'Retirada no campus, pelo preço do restaurante universitário.',
      ],
      notas: 'Mostre o cardápio validado pelo curso de Nutrição.',
      critica: '',
    },
  ],
  /** Slide exibido no modo apresentação. */
  apresentacao: {
    numero: 1,
    total: 12,
    titulo: 'O problema',
    bullets: [
      'Campi novos não têm restaurante universitário.',
      'A alternativa mais próxima custa mais do que cabe no orçamento do estudante.',
    ],
  },
};

/**
 * Conversa com o Mentor. A pergunta do aluno e as duas respostas foram escritas para a landing,
 * no formato que o prompt do Mentor pede (apps/api/src/lib/mentor.ts): parágrafos curtos, no
 * máximo um framework do catálogo com o autor entre parênteses, e sempre uma pergunta no fim.
 * Não são respostas geradas pela IA.
 */
export const mentorExample = {
  aluno: 'Nossa proposta de valor é ter a marmita mais completa e saudável do mercado.',
  respostas: {
    socratico:
      '“Mais completa” descreve o produto, não o benefício para quem compra. No Value Proposition Design (Osterwalder), a proposta de valor começa pela dor do cliente.\n\nSe a Cozinha Coletiva sumisse amanhã, quem sentiria mais falta, e por quê?',
    desafiador:
      'Quase toda marmitaria diz que é saudável. Um investidor vai perguntar o que impede o restaurante ao lado de copiar o seu cardápio na semana que vem.\n\nNa Estratégia do Oceano Azul (Kim e Mauborgne), diferenciar é mudar o que o cliente compara, não fazer mais do mesmo.\n\nO que a Cozinha Coletiva faz que um concorrente não consegue copiar em um mês?',
  },
};
