/**
 * Formatos de pitch. Primeiro os de banca e evento, que o público da plataforma usa mais (seleção de
 * incubadora, edital, demo day, feira); depois os de investidor. Cada parte da estrutura diz a que
 * seção do projeto corresponde, para a tela ligar slide, evidência e lacuna.
 *
 * Os ids antigos (sequoia, yc, airbnb, kawasaki, a16z, esg) continuam valendo para os pitches já salvos.
 */
import type { SecaoPitch } from './pitch';

export type GrupoFormato = 'banca' | 'investidor';

export interface ParteFormato {
  numero: number;
  titulo: string;
  descricao: string;
  secao: SecaoPitch;
}

export interface FormatoPitch {
  id: string;
  nome: string;
  grupo: GrupoFormato;
  /** Tempo-alvo da apresentação, em minutos. */
  duracaoMin: number;
  slidesCount: number;
  quandoUsar: string;
  /** Fonte do formato, quando ele segue um modelo publicado. */
  referencia?: string;
  estrutura: ParteFormato[];
}

const p = (numero: number, titulo: string, descricao: string, secao: SecaoPitch): ParteFormato => ({ numero, titulo, descricao, secao });

const LISTA: Omit<FormatoPitch, 'slidesCount'>[] = [
  {
    id: 'banca',
    nome: 'Banca de incubadora ou edital',
    grupo: 'banca',
    duracaoMin: 7,
    quandoUsar: 'Seleção de incubadora, edital de inovação, banca de disciplina ou do núcleo de empreendedorismo.',
    estrutura: [
      p(1, 'Quem somos e o que fazemos', 'O negócio em uma frase: o que é, para quem e por que importa.', 'sintese'),
      p(2, 'O problema e quem o sente', 'A dor do cliente, contada com um caso concreto.', 'problema'),
      p(3, 'O que as evidências mostram', 'O que as entrevistas e os testes confirmaram sobre o problema.', 'problema'),
      p(4, 'Solução e proposta de valor', 'Como resolvem e o que o cliente ganha.', 'solucao'),
      p(5, 'Mercado e concorrência', 'Tamanho da oportunidade e quem mais resolve o problema hoje.', 'mercado'),
      p(6, 'Modelo de negócio e métrica principal', 'Como o negócio ganha dinheiro e que número mostra que está dando certo.', 'modelo'),
      p(7, 'Estágio, aprendizados e próximos passos', 'Onde estão, o que mudou com os testes (pivôs) e o que vão testar agora.', 'tracao'),
      p(8, 'Equipe e o que buscam', 'Por que esta equipe e o que pedem à banca: vaga, recurso, mentoria.', 'pedido'),
    ],
  },
  {
    id: 'demoday',
    nome: 'Demo day (3 minutos)',
    grupo: 'banca',
    duracaoMin: 3,
    quandoUsar: 'Demo day de aceleradora ou incubadora, feira e evento de inovação com tempo curto.',
    estrutura: [
      p(1, 'O que fazemos', 'Uma frase que qualquer pessoa entende.', 'sintese'),
      p(2, 'O problema', 'Quem sofre, quanto custa e como resolve hoje.', 'problema'),
      p(3, 'A solução', 'Como funciona, mostrado de forma simples.', 'solucao'),
      p(4, 'Evidências e tração', 'O que já foi provado: entrevistas, testes, vendas, métrica principal.', 'tracao'),
      p(5, 'Modelo e mercado', 'Quem paga, quanto e quão grande é a oportunidade.', 'modelo'),
      p(6, 'Equipe e pedido', 'Quem são e o que buscam no evento.', 'pedido'),
    ],
  },
  {
    id: 'elevador',
    nome: 'Pitch de elevador (1 minuto)',
    grupo: 'banca',
    duracaoMin: 1,
    quandoUsar: 'Conversa rápida em feira, estande ou corredor de evento; abertura de uma reunião.',
    estrutura: [
      p(1, 'Para quem e qual problema', 'Quem sente a dor e por que ela importa.', 'problema'),
      p(2, 'Como resolvemos e por que nós', 'A solução e o diferencial da equipe.', 'solucao'),
      p(3, 'O que já provamos e o que buscamos', 'A principal evidência e o pedido.', 'tracao'),
    ],
  },
  {
    id: 'esg',
    nome: 'Impacto socioambiental',
    grupo: 'banca',
    duracaoMin: 10,
    quandoUsar: 'Editais de fomento e fundos de impacto, quando o impacto é parte da proposta.',
    estrutura: [
      p(1, 'A tese de impacto', 'Que desafio social ou ambiental resolvem e a que ODS se liga.', 'sintese'),
      p(2, 'O problema e quem o sofre', 'A dor social ou ambiental, com evidência.', 'problema'),
      p(3, 'A solução e como gera impacto', 'Como o produto produz mudança mensurável.', 'solucao'),
      p(4, 'Modelo de negócio e sustentabilidade', 'Como o impacto se liga à receita.', 'modelo'),
      p(5, 'Mercado e oportunidade', 'Tamanho do público e do mercado atendido.', 'mercado'),
      p(6, 'Indicadores de impacto', 'Como medem o resultado, com a métrica principal.', 'tracao'),
      p(7, 'Inovação e diferencial', 'O que torna a solução difícil de copiar.', 'concorrencia'),
      p(8, 'Equipe e governança', 'Quem faz e como presta contas.', 'equipe'),
      p(9, 'Próximos passos', 'O que vão testar e como pretendem ampliar o impacto.', 'tracao'),
      p(10, 'O que buscam', 'Recurso ou parceria e como será usado.', 'pedido'),
    ],
  },
  {
    id: 'sequoia',
    nome: 'Sequoia (rodadas seed e série A)',
    grupo: 'investidor',
    duracaoMin: 10,
    referencia: 'Sequoia Capital, "Writing a Business Plan".',
    quandoUsar: 'Conversa com fundos de investimento, quando já há evidências de mercado.',
    estrutura: [
      p(1, 'Propósito', 'A missão da empresa em uma frase.', 'sintese'),
      p(2, 'Problema', 'A dor do cliente, mostrando que é real.', 'problema'),
      p(3, 'Solução', 'A proposta de valor e por que resolve o problema.', 'solucao'),
      p(4, 'Por que agora', 'O que mudou no mundo que abre a oportunidade.', 'mercado'),
      p(5, 'Tamanho do mercado', 'TAM, SAM e SOM e o cliente ideal.', 'mercado'),
      p(6, 'Produto', 'Como funciona e o que vem a seguir.', 'solucao'),
      p(7, 'Modelo de negócio', 'Como o negócio ganha dinheiro.', 'modelo'),
      p(8, 'Concorrência', 'Alternativas do cliente e a vantagem de vocês.', 'concorrencia'),
      p(9, 'Equipe', 'Fundadores e por que são a equipe certa.', 'equipe'),
      p(10, 'Tração', 'Evidências e métrica principal.', 'tracao'),
      p(11, 'Finanças', 'Projeções e premissas, do Plano financeiro.', 'modelo'),
      p(12, 'Pedido', 'Quanto buscam e como o recurso será usado.', 'pedido'),
    ],
  },
  {
    id: 'yc',
    nome: 'Y Combinator (2 minutos)',
    grupo: 'investidor',
    duracaoMin: 2,
    referencia: 'Y Combinator, orientações para o demo day.',
    quandoUsar: 'Apresentação muito curta para investidores-anjo ou aceleradoras.',
    estrutura: [
      p(1, 'O que fazemos', 'Uma frase clara.', 'sintese'),
      p(2, 'Problema e oportunidade', 'Qual ineficiência vocês encontraram.', 'problema'),
      p(3, 'Tração', 'O que já foi provado, em números reais.', 'tracao'),
      p(4, 'Modelo de negócio e mercado', 'Como ganham dinheiro e quão grande é isso.', 'modelo'),
      p(5, 'Equipe', 'Por que esta equipe consegue executar.', 'equipe'),
    ],
  },
  {
    id: 'kawasaki',
    nome: 'Kawasaki 10/20/30',
    grupo: 'investidor',
    duracaoMin: 20,
    referencia: 'Guy Kawasaki, "A arte do começo".',
    quandoUsar: 'Reunião presencial de 20 minutos: 10 slides, letra de pelo menos 30 pontos.',
    estrutura: [
      p(1, 'Título', 'Nome, o que fazem e contato.', 'sintese'),
      p(2, 'Problema ou oportunidade', 'A dor que vocês aliviam.', 'problema'),
      p(3, 'Proposta de valor', 'O ganho para o cliente.', 'solucao'),
      p(4, 'O que há por trás', 'A tecnologia ou o conhecimento que sustenta a solução.', 'solucao'),
      p(5, 'Modelo de negócio', 'Quem paga, quanto e com que frequência.', 'modelo'),
      p(6, 'Como chegar ao cliente', 'Canais e primeiros clientes.', 'cliente'),
      p(7, 'Concorrência', 'Alternativas e diferencial.', 'concorrencia'),
      p(8, 'Equipe', 'Quem faz o quê.', 'equipe'),
      p(9, 'Projeções e métricas', 'Métrica principal e premissas financeiras.', 'tracao'),
      p(10, 'Situação atual e cronograma', 'Onde estão, próximos passos e uso do recurso.', 'pedido'),
    ],
  },
  {
    id: 'airbnb',
    nome: 'Narrativo',
    grupo: 'investidor',
    duracaoMin: 8,
    referencia: 'Inspirado na apresentação de 2009 do Airbnb.',
    quandoUsar: 'Quando a história do cliente é o principal argumento.',
    estrutura: [
      p(1, 'A ideia', 'O negócio em uma frase.', 'sintese'),
      p(2, 'O problema', 'A frustração do cliente, contada como história.', 'problema'),
      p(3, 'A solução', 'Como a vida do cliente muda.', 'solucao'),
      p(4, 'Evidências de demanda', 'O que mostra que as pessoas querem isso.', 'tracao'),
      p(5, 'Tamanho do mercado', 'Quantas pessoas ou empresas têm o problema.', 'mercado'),
      p(6, 'O produto', 'Como o cliente usa.', 'solucao'),
      p(7, 'Modelo de negócio', 'Como o dinheiro entra.', 'modelo'),
      p(8, 'Como chegar ao cliente', 'Os primeiros clientes e os canais.', 'cliente'),
      p(9, 'Concorrência', 'Alternativas do cliente.', 'concorrencia'),
      p(10, 'Por que vamos vencer', 'Diferencial e equipe.', 'equipe'),
    ],
  },
  {
    id: 'a16z',
    nome: 'Tração e unit economics (série A)',
    grupo: 'investidor',
    duracaoMin: 12,
    quandoUsar: 'Quando já há vendas recorrentes e números de aquisição e retenção de clientes.',
    estrutura: [
      p(1, 'Visão', 'Aonde a empresa quer chegar.', 'sintese'),
      p(2, 'Problema e mercado', 'Por que o mercado precisa disso agora.', 'problema'),
      p(3, 'Solução', 'O produto e como funciona.', 'solucao'),
      p(4, 'Por que nós', 'A vantagem da equipe.', 'equipe'),
      p(5, 'Crescimento', 'Receita e clientes ao longo do tempo.', 'tracao'),
      p(6, 'Unit economics', 'Custo de aquisição, valor do cliente e margem.', 'modelo'),
      p(7, 'Como vendem', 'Estratégia de vendas e marketing.', 'cliente'),
      p(8, 'Concorrência', 'Posicionamento e defesa.', 'concorrencia'),
      p(9, 'Plano de execução', 'Próximos 18 meses.', 'tracao'),
      p(10, 'Necessidade de recursos', 'Tamanho da rodada e uso.', 'pedido'),
    ],
  },
];

export const FORMATOS_PITCH: FormatoPitch[] = LISTA.map((f) => ({ ...f, slidesCount: f.estrutura.length }));

export function formatoPitch(id: string | undefined | null): FormatoPitch | undefined {
  return FORMATOS_PITCH.find((f) => f.id === String(id ?? '').toLowerCase());
}

/**
 * O banco guarda o formato num enum antigo (SEQUOIA, YC, AIRBNB, KAWASAKI, A16Z, ESG). Os formatos novos
 * são guardados no enum mais próximo, e o id real vai em `conteudo.formatoId`, sem mudar o schema.
 */
const ENUM_FORMATO: Record<string, string> = {
  sequoia: 'SEQUOIA',
  yc: 'YC',
  airbnb: 'AIRBNB',
  kawasaki: 'KAWASAKI',
  a16z: 'A16Z',
  esg: 'ESG',
  banca: 'KAWASAKI',
  demoday: 'YC',
  elevador: 'YC',
};
export const enumDoFormato = (id: string): string => ENUM_FORMATO[id] ?? 'SEQUOIA';
