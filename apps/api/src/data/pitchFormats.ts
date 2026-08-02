export interface PitchFormat {
  id: string;
  nome: string;
  slidesCount: number;
  quandoUsar: string;
  estrutura: { numero: number; titulo: string; descricao: string }[];
}

export const pitchFormats: PitchFormat[] = [
  {
    id: 'sequoia',
    nome: 'Sequoia Capital',
    slidesCount: 12,
    quandoUsar: 'Rodadas Seed e Série A com fundos institucionais',
    estrutura: [
      { numero: 1, titulo: 'Company Purpose', descricao: 'A missão da empresa em uma frase curta.' },
      { numero: 2, titulo: 'Problema', descricao: 'A dor do cliente. Mostre que é grande e real.' },
      { numero: 3, titulo: 'Solução', descricao: 'Sua proposta de valor e por que resolve o problema.' },
      { numero: 4, titulo: 'Por que agora', descricao: 'O timing. Por que não há 5 anos ou daqui a 5 anos?' },
      { numero: 5, titulo: 'Tamanho de mercado', descricao: 'TAM, SAM, SOM e o perfil do cliente ideal.' },
      { numero: 6, titulo: 'Produto', descricao: 'Como funciona (linha do tempo, features, arquitetura).' },
      { numero: 7, titulo: 'Modelo de negócio', descricao: 'Como você faz dinheiro (receita, preço, LTV, CAC).' },
      { numero: 8, titulo: 'Competição', descricao: 'Mapeamento de concorrentes e sua vantagem injusta.' },
      { numero: 9, titulo: 'Time', descricao: 'Fundadores e principais talentos. Por que são a equipe certa?' },
      { numero: 10, titulo: 'Tração', descricao: 'Métricas, crescimento mês a mês, clientes chave.' },
      { numero: 11, titulo: 'Financeiro', descricao: 'Projeções financeiras (3 anos) e capital necessário.' },
      { numero: 12, titulo: 'Ask', descricao: 'Quanto estão buscando e como o dinheiro será usado.' }
    ]
  },
  {
    id: 'yc',
    nome: 'Y Combinator',
    slidesCount: 5,
    quandoUsar: 'Demo Day, aceleradoras, apresentações curtas de 2 minutos',
    estrutura: [
      { numero: 1, titulo: 'O que fazemos', descricao: 'Elevator pitch claro e conciso.' },
      { numero: 2, titulo: 'O Problema / Oportunidade', descricao: 'Qual ineficiência vocês descobriram?' },
      { numero: 3, titulo: 'Tração', descricao: 'Gráfico que vai para cima e para a direita.' },
      { numero: 4, titulo: 'Modelo de Negócios / Mercado', descricao: 'Como ganham dinheiro e quão grande é isso.' },
      { numero: 5, titulo: 'Time', descricao: 'Por que essa equipe pode executar isso.' }
    ]
  },
  {
    id: 'airbnb',
    nome: 'Airbnb Narrativo',
    slidesCount: 10,
    quandoUsar: 'Quando a história emocional e o design são os diferenciais',
    estrutura: [
      { numero: 1, titulo: 'O Conceito', descricao: 'Resumo da visão.' },
      { numero: 2, titulo: 'O Problema', descricao: 'Frustração dos usuários (ex: preço, cultura).' },
      { numero: 3, titulo: 'A Solução', descricao: 'Como a plataforma resolve isso.' },
      { numero: 4, titulo: 'Validação de Mercado', descricao: 'Tamanho do mercado e demanda.' },
      { numero: 5, titulo: 'Tamanho do Mercado', descricao: 'Números absolutos do mercado.' },
      { numero: 6, titulo: 'O Produto', descricao: 'Telas, UX, como o usuário interage.' },
      { numero: 7, titulo: 'Modelo de Negócios', descricao: 'Modelo de receita.' },
      { numero: 8, titulo: 'Adoção / Go-to-Market', descricao: 'Como conseguirão os primeiros usuários.' },
      { numero: 9, titulo: 'Concorrência', descricao: 'Matriz comparativa.' },
      { numero: 10, titulo: 'Vantagem Competitiva', descricao: 'Por que vencerão a concorrência.' }
    ]
  },
  {
    id: 'kawasaki',
    nome: 'Guy Kawasaki 10/20/30',
    slidesCount: 10,
    quandoUsar: 'Apresentações presenciais de 20 minutos com fonte 30pt',
    estrutura: [
      { numero: 1, titulo: 'Título', descricao: 'Nome, logo, contato.' },
      { numero: 2, titulo: 'Problema / Oportunidade', descricao: 'Descreva a dor que estão aliviando.' },
      { numero: 3, titulo: 'Proposta de Valor', descricao: 'A essência da solução.' },
      { numero: 4, titulo: 'A Mágica Oculta', descricao: 'A tecnologia secreta ou vantagem injusta.' },
      { numero: 5, titulo: 'Modelo de Negócios', descricao: 'Como o dinheiro flui para o caixa.' },
      { numero: 6, titulo: 'Plano de Go-to-Market', descricao: 'Como chegar no cliente final.' },
      { numero: 7, titulo: 'Análise Competitiva', descricao: 'Panorama geral da concorrência.' },
      { numero: 8, titulo: 'Equipe de Gestão', descricao: 'Key players e board de diretores.' },
      { numero: 9, titulo: 'Projeções e Principais Métricas', descricao: 'Previsões para 3 anos.' },
      { numero: 10, titulo: 'Status Atual, Conquistas, Cronograma', descricao: 'Onde estão hoje e uso dos fundos.' }
    ]
  },
  {
    id: 'a16z',
    nome: 'Andreessen Horowitz',
    slidesCount: 10,
    quandoUsar: 'Quando já existe tração comprovada e unit economics fortes',
    estrutura: [
      { numero: 1, titulo: 'Visão da Empresa', descricao: 'Resumo da visão.' },
      { numero: 2, titulo: 'Problema + Mercado', descricao: 'Por que o mercado precisa disso agora.' },
      { numero: 3, titulo: 'A Solução', descricao: 'O produto e a arquitetura técnica.' },
      { numero: 4, titulo: 'O Porquê Nós', descricao: 'Vantagem do time.' },
      { numero: 5, titulo: 'Métricas de Crescimento', descricao: 'Tração de receita e usuários.' },
      { numero: 6, titulo: 'Unit Economics', descricao: 'CAC, LTV e margem de contribuição.' },
      { numero: 7, titulo: 'Go-to-Market', descricao: 'Estratégia de vendas e marketing.' },
      { numero: 8, titulo: 'Landscape Competitivo', descricao: 'Onde se posicionam e defensabilidade.' },
      { numero: 9, titulo: 'Plano de Execução', descricao: 'Cronograma dos próximos 18 meses.' },
      { numero: 10, titulo: 'Necessidade Financeira', descricao: 'Tamanho da rodada e valuation.' }
    ]
  },
  {
    id: 'esg',
    nome: 'ESG / Impacto',
    slidesCount: 10,
    quandoUsar: 'Fundos de impacto, editais públicos, fomento (ex: BNDES, PIPE)',
    estrutura: [
      { numero: 1, titulo: 'A Tese de Impacto', descricao: 'Qual ODS ou grande desafio social/ambiental resolvem.' },
      { numero: 2, titulo: 'O Problema Sistêmico', descricao: 'A dor social/ambiental e quem sofre.' },
      { numero: 3, titulo: 'A Solução e a Teoria da Mudança', descricao: 'Como o produto gera impacto mensurável.' },
      { numero: 4, titulo: 'Modelo de Negócios e Sustentabilidade', descricao: 'Como o impacto gera (ou está atrelado a) receita financeira.' },
      { numero: 5, titulo: 'Mercado e Oportunidade', descricao: 'Dimensionamento do mercado endereçável.' },
      { numero: 6, titulo: 'Métricas de Impacto e KPIs', descricao: 'Como medem o sucesso (vidas afetadas, carbono reduzido).' },
      { numero: 7, titulo: 'Inovação e Vantagem Competitiva', descricao: 'Barreiras de entrada e inovação aberta.' },
      { numero: 8, titulo: 'Governança e Equipe', descricao: 'O time, conselho e transparência.' },
      { numero: 9, titulo: 'Roadmap e Escala', descricao: 'Plano de expansão territorial/social.' },
      { numero: 10, titulo: 'O Ask', descricao: 'Rodada e como os fundos catalisam o impacto.' }
    ]
  }
];
