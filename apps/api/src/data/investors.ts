export interface Investor {
  nome: string;
  tipo: 'VC' | 'Aceleradora' | 'Anjo' | 'Governo/Fomento';
  estagios: ('Ideação' | 'Pré-Seed' | 'Seed' | 'Série A' | 'Série B+')[];
  setoresFoco: string[];
  ticketMin: number;
  ticketMax: number;
  regiaoFoco: string[];
  criterios: string[];
  portfolioDestaque: string[];
  site: string;
}

export const investors: Investor[] = [
  {
    nome: 'Kaszek',
    tipo: 'VC',
    estagios: ['Seed', 'Série A', 'Série B+'],
    setoresFoco: ['agnóstico', 'Tecnologia', 'Finanças', 'Saúde', 'Educação'],
    ticketMin: 5000000,
    ticketMax: 50000000,
    regiaoFoco: ['Brasil', 'América Latina'],
    criterios: ['Equipe excepcional', 'Mercado enorme', 'Diferencial tecnológico'],
    portfolioDestaque: ['Nubank', 'QuintoAndar', 'Kavak'],
    site: 'https://kaszek.com'
  },
  {
    nome: 'Canary',
    tipo: 'VC',
    estagios: ['Pré-Seed', 'Seed'],
    setoresFoco: ['agnóstico', 'Tecnologia', 'SaaS', 'Fintech', 'Logística'],
    ticketMin: 1000000,
    ticketMax: 10000000,
    regiaoFoco: ['Brasil', 'América Latina'],
    criterios: ['Primeiro cheque institucional', 'Foco no time', 'Crescimento rápido'],
    portfolioDestaque: ['Buser', 'Trybe', 'Sólides'],
    site: 'https://canary.vc'
  },
  {
    nome: 'Bossa Nova Investimentos',
    tipo: 'VC',
    estagios: ['Pré-Seed', 'Seed'],
    setoresFoco: ['B2B', 'B2B2C', 'Tecnologia', 'SaaS'],
    ticketMin: 100000,
    ticketMax: 1500000,
    regiaoFoco: ['Brasil', 'Estados Unidos'],
    criterios: ['Receita recorrente', 'Breakeven próximo', 'Modelo validado'],
    portfolioDestaque: ['Melhor Envio', 'Reclame Aqui', 'Agenda Edu'],
    site: 'https://bossainvest.com'
  },
  {
    nome: 'Astella',
    tipo: 'VC',
    estagios: ['Seed', 'Série A'],
    setoresFoco: ['SaaS', 'Marketplace', 'Consumer', 'Educação'],
    ticketMin: 2000000,
    ticketMax: 15000000,
    regiaoFoco: ['Brasil'],
    criterios: ['Product-Market Fit claro', 'Unit economics saudáveis', 'Visão de longo prazo'],
    portfolioDestaque: ['RD Station', 'Sallve', 'Omie'],
    site: 'https://astellainvest.com'
  },
  {
    nome: 'DOMO Invest',
    tipo: 'VC',
    estagios: ['Seed', 'Série A'],
    setoresFoco: ['B2C', 'B2B2C', 'Consumer', 'Finanças', 'Varejo'],
    ticketMin: 2000000,
    ticketMax: 10000000,
    regiaoFoco: ['Brasil'],
    criterios: ['Mercados massivos', 'Times experientes', 'Execução ágil'],
    portfolioDestaque: ['Loggi', 'Gympass', 'Hotmart'],
    site: 'https://domoinvest.com.br'
  },
  {
    nome: 'SEBRAE Startups',
    tipo: 'Governo/Fomento',
    estagios: ['Ideação', 'Pré-Seed'],
    setoresFoco: ['agnóstico', 'Agrotech', 'Indústria', 'Serviços'],
    ticketMin: 0,
    ticketMax: 200000,
    regiaoFoco: ['Brasil'],
    criterios: ['Inovação', 'Impacto local', 'Viabilidade técnica'],
    portfolioDestaque: ['Startups locais', 'Editais de Inovação', 'Catalisa ICT'],
    site: 'https://sebraestartups.com.br'
  },
  {
    nome: 'Google for Startups',
    tipo: 'Aceleradora',
    estagios: ['Seed', 'Série A'],
    setoresFoco: ['Tecnologia', 'SaaS', 'Cloud', 'AI', 'Diversidade'],
    ticketMin: 100000,
    ticketMax: 500000,
    regiaoFoco: ['Brasil', 'América Latina', 'Global'],
    criterios: ['Uso intenso de tecnologia', 'Diversidade de fundadores', 'Potencial de escala'],
    portfolioDestaque: ['Idwall', 'Gupy', 'Arquivei'],
    site: 'https://startup.google.com'
  },
  {
    nome: 'Liga Ventures',
    tipo: 'Aceleradora',
    estagios: ['Ideação', 'Pré-Seed', 'Seed'],
    setoresFoco: ['Healthtech', 'Retailtech', 'Insurtech', 'AutoTech'],
    ticketMin: 0, // Aceleração corporativa, foco em parcerias
    ticketMax: 1000000,
    regiaoFoco: ['Brasil'],
    criterios: ['Fit com corporates', 'Soluções B2B', 'Maturidade de produto'],
    portfolioDestaque: ['TNH Health', 'Voll', 'AIO'],
    site: 'https://liga.ventures'
  },
  {
    nome: 'Inovabra (Bradesco)',
    tipo: 'Aceleradora',
    estagios: ['Seed', 'Série A'],
    setoresFoco: ['Fintech', 'Insurtech', 'Agrotech', 'Blockchain', 'Cybersecurity'],
    ticketMin: 1000000,
    ticketMax: 20000000,
    regiaoFoco: ['Brasil'],
    criterios: ['Sinergia com Bradesco', 'Segurança robusta', 'Tecnologias disruptivas'],
    portfolioDestaque: ['Ripio', 'Semantix', 'Konduto'],
    site: 'https://inovabra.com.br'
  },
  {
    nome: 'ACE Startups',
    tipo: 'VC',
    estagios: ['Pré-Seed', 'Seed'],
    setoresFoco: ['agnóstico', 'SaaS', 'B2B', 'Fintech', 'Retailtech'],
    ticketMin: 300000,
    ticketMax: 1500000,
    regiaoFoco: ['Brasil', 'América Latina'],
    criterios: ['Time focado', 'Solução para problemas reais', 'Alta velocidade de iteração'],
    portfolioDestaque: ['Decorati', 'Melhor Envio', 'Zumpy'],
    site: 'https://acestartups.com.br'
  }
];
