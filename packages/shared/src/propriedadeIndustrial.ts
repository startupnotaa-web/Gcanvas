import type { TermoGlossario } from './glossarioInvestidor';

/**
 * Glossário de propriedade industrial e de inovação (marcas, patentes, Lei de Inovação, ICT e NIT).
 * Termos de referência jurídica: cada `fonte` aponta para o texto da lei ou para a fonte consultada.
 * Não é aconselhamento jurídico. Prazos e artigos devem ser conferidos na versão consolidada antes de publicar.
 */
export const GLOSSARIO_PROPRIEDADE_INDUSTRIAL: TermoGlossario[] = [
  { termo: 'Propriedade industrial', definicao: 'Conjunto de direitos sobre criações e sinais distintivos que podem ser registrados ou patenteados.', fonte: 'Lei 9.279/1996 (LPI), art. 2º (planalto.gov.br/ccivil_03/LEIS/L9279.htm), com a redação dada pela Lei 14.852/2024' },
  { termo: 'Marca', definicao: 'Sinal que distingue produtos ou serviços de outros. O direito nasce do registro concedido pelo INPI e vale por 10 anos a contar da concessão, prorrogável pelo titular.', fonte: 'Senado Federal, especial "Patentes" (www12.senado.leg.br/noticias/especiais/especial-cidadania/patentes); artigo da LPI a confirmar na versão consolidada' },
  { termo: 'Patente de invenção', definicao: 'Título temporário que protege uma invenção nova, com atividade inventiva e aplicação industrial. Descobertas, teorias científicas, métodos matemáticos e concepções puramente abstratas não são invenção.', fonte: 'Lei 9.279/1996 (LPI), arts. 8º, 10 e 13 (planalto.gov.br/ccivil_03/LEIS/L9279.htm)' },
  { termo: 'Modelo de utilidade', definicao: 'Objeto de uso prático, ou parte dele, com nova forma ou disposição que envolva ato inventivo e melhore a função no uso ou na fabricação.', fonte: 'Lei 9.279/1996 (LPI), art. 9º (planalto.gov.br/ccivil_03/LEIS/L9279.htm)' },
  { termo: 'Vigência da patente', definicao: 'Prazo em que a patente protege a invenção: 20 anos para patente de invenção e 15 anos para modelo de utilidade, contados da data de depósito do pedido.', fonte: 'Lei 9.279/1996 (LPI), art. 40, caput (modeloinicial.com.br/lei/LPI/array-0x55e12e9ec0f8/art-40); WIPO, Patent Judicial Guide, Brasil, seção 3.1.6' },
  { termo: 'Lei de Inovação', definicao: 'Lei que estabelece medidas de incentivo à inovação e à pesquisa científica e tecnológica no ambiente produtivo, incluindo a cooperação entre empresas e instituições de pesquisa.', fonte: 'Lei 10.973/2004, art. 1º, com a redação da Lei 13.243/2016 (planalto.gov.br/ccivil_03/_Ato2004-2006/2004/Lei/L10.973compilado.htm)' },
  { termo: 'ICT', definicao: 'Instituição Científica, Tecnológica e de Inovação: órgão público ou entidade privada sem fins lucrativos que pesquisa ou desenvolve produtos, serviços ou processos. Universidades e institutos de pesquisa costumam ser ICTs.', fonte: 'Lei 10.973/2004, art. 2º, inciso V (planalto.gov.br/ccivil_03/_Ato2004-2006/2004/Lei/L10.973compilado.htm)' },
  { termo: 'NIT', definicao: 'Núcleo de Inovação Tecnológica: estrutura de uma ou mais ICTs que gere a política institucional de inovação, incluindo patentes, marcas e transferência de tecnologia.', fonte: 'Lei 10.973/2004, art. 2º, inciso VI (planalto.gov.br/ccivil_03/_Ato2004-2006/2004/Lei/L10.973compilado.htm)' },
];
