/**
 * Prompts da IA para o Quadro de Hipóteses. Separados do SDK para serem testáveis.
 * Regra comum: a IA sugere e organiza; nunca afirma que uma hipótese foi validada nem inventa dados.
 */

export const CATEGORIAS_IA = ['problema', 'cliente', 'solucao', 'receita', 'canais', 'mercado'] as const;

const cortar = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

export function promptSugerirHipoteses(nomeProjeto: string, contexto: string, existentes: string[]): string {
  const lista = existentes.length ? existentes.map((t) => `- ${cortar(t, 200)}`).join('\n') : '(nenhuma)';
  return `Você ajuda empreendedores iniciantes a transformar o que escreveram sobre a própria startup em hipóteses testáveis.

Projeto: ${cortar(nomeProjeto, 120)}
O que a pessoa já escreveu nos módulos (formato modulo.campo: texto):
${contexto || '(quase nada preenchido ainda)'}

Hipóteses que ela já tem (não repita):
${lista}

Tarefa: proponha até 5 hipóteses novas, as mais arriscadas primeiro (as que, se estiverem erradas, derrubam o negócio).
Regras:
- Cada hipótese é uma afirmação curta e testável sobre o mundo real, em português do Brasil, com até 20 palavras. Ex.: "Donas de ateliê perdem pedidos por falta de registro".
- Baseie-se só no que a pessoa escreveu. Não invente números de mercado, nomes de empresas nem dados.
- O experimento deve ser barato e possível em até 2 semanas (entrevistas, teste de página, pré-venda, protótipo de papel).
- O critério de sucesso diz o que precisa acontecer para considerar a hipótese apoiada, com um número (ex.: "3 de 5 entrevistados descrevem o problema sem eu sugerir").
- "origem" cita de qual parte do que ela escreveu a hipótese saiu (ex.: "Proposta de valor"), ou fica vazia.
- categoria: uma de ${CATEGORIAS_IA.join(', ')}.`;
}

export function promptRoteiro(hipotese: string, experimento: string): string {
  return `Você prepara roteiros de entrevista de descoberta de clientes para empreendedores iniciantes, seguindo a lógica de perguntar sobre o passado e o comportamento real, não sobre opiniões ou intenções futuras.

Hipótese a investigar: "${cortar(hipotese, 300)}"
Experimento planejado: "${cortar(experimento || 'entrevistas com possíveis clientes', 300)}"

Escreva em português do Brasil:
- "perguntas": de 6 a 8 perguntas abertas, na ordem em que devem ser feitas. Perguntas sobre a última vez que algo aconteceu, como a pessoa resolve hoje, quanto isso custa, o que já tentou. Nunca descreva a solução nem pergunte se a pessoa compraria.
- "evitar": 3 perguntas tentadoras que NÃO devem ser feitas, porque induzem a resposta (ex.: "Você usaria um app que...?").
- "sinais": 3 sinais concretos que, se aparecerem nas respostas, apoiam a hipótese.
Lembre o entrevistador de não registrar nome, telefone ou e-mail de quem participou.`;
}

export function promptResumirEvidencias(hipotese: string, criterio: string, evidencias: { tipo: string; resumo: string }[]): string {
  const linhas = evidencias.map((e, i) => `${i + 1}. [${e.tipo}] ${cortar(e.resumo.replace(/\s+/g, ' '), 500)}`).join('\n');
  return `Você ajuda um empreendedor a ler as evidências que ele mesmo coletou sobre uma hipótese.

Hipótese: "${cortar(hipotese, 300)}"
Critério de sucesso definido por ele: "${cortar(criterio || 'não definido', 300)}"
Evidências registradas:
${linhas}

Responda em português do Brasil, sem inventar nada além do que está nas evidências:
- "aFavor": até 4 pontos das evidências que apoiam a hipótese, citando o número da evidência.
- "contra": até 4 pontos que a contrariam ou enfraquecem, citando o número.
- "lacunas": até 3 coisas que ainda faltam saber para decidir.
- "leitura": uma frase dizendo se o critério de sucesso parece atingido, não atingido ou se ainda não dá para dizer. Deixe claro que a decisão é dele.
Não diga que a hipótese está validada ou invalidada.`;
}
