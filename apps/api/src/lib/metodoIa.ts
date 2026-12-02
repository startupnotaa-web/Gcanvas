/**
 * Prompts da IA para os módulos do método (FOFA, coerência da síntese, sumário executivo e riscos).
 * Separados do SDK para serem testáveis. Regras comuns: usar só o que a pessoa escreveu,
 * não inventar números, nomes nem dados, e não dar notas: quem avalia é a pessoa.
 */

const cortar = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

export interface ParFofa {
  quadrante: 'QI' | 'QII' | 'QIII' | 'QIV';
  interno: string;
  externo: string;
  nota: number;
}

const SENTIDO: Record<ParFofa['quadrante'], string> = {
  QI: 'força × oportunidade: como usar a força para aproveitar a oportunidade',
  QII: 'força × ameaça: como usar a força para reduzir a ameaça',
  QIII: 'fraqueza × oportunidade: como corrigir a fraqueza para não perder a oportunidade',
  QIV: 'fraqueza × ameaça: como reduzir a fraqueza antes que a ameaça a explore',
};

export function promptEstrategiasFofa(nomeProjeto: string, pares: ParFofa[]): string {
  const lista = pares
    .map((p, i) => `${i + 1}. [${p.quadrante}, nota ${p.nota} de 3] ${SENTIDO[p.quadrante]}\n   Interno: "${cortar(p.interno, 200)}"\n   Externo: "${cortar(p.externo, 200)}"`)
    .join('\n');
  return `Você ajuda empreendedores iniciantes a transformar o cruzamento da matriz FOFA em estratégias.

Projeto: ${cortar(nomeProjeto, 120)}
Cruzamentos que a própria pessoa marcou como mais significativos:
${lista}

Para cada cruzamento, na mesma ordem, escreva em português do Brasil uma estratégia concreta de uma a duas frases, começando por um verbo no infinitivo.
Regras:
- Use só o que está nos cruzamentos. Não invente números, prazos, nomes de empresas nem dados.
- Não avalie nem mude as notas: elas são da pessoa.
- Devolva exatamente ${pares.length} estratégias.`;
}

export function promptCoerencia(nomeProjeto: string, briefing: string, contexto: string): string {
  return `Você ajuda empreendedores iniciantes a conferir se o próprio modelo de negócio é coerente.

Projeto: ${cortar(nomeProjeto, 120)}
Briefing que a pessoa escreveu, com as próprias palavras:
"${cortar(briefing.trim(), 1500)}"

O que ela escreveu nos módulos anteriores (formato modulo.campo: texto):
${contexto || '(quase nada preenchido ainda)'}

Tarefa, em português do Brasil. Não reescreva o briefing nem proponha um texto novo: ele é da pessoa.
- "incoerencias": até 3 frases curtas apontando onde o briefing e os módulos não combinam, ou onde os módulos não combinam entre si (ex.: o público da Ideação é diferente do cliente que paga na Estrutura de gestão). Cite os dois lados. Lista vazia se não houver.
- "lacunas": até 3 frases curtas dizendo o que o briefing deixa de responder entre: para quem é, que problema resolve, como entrega valor, como ganha dinheiro e por que essa equipe. Lista vazia se não faltar nada.
Regras: não invente números, nomes nem dados; não dê notas nem diga se o negócio é bom.`;
}

export function promptSumario(nomeProjeto: string, contexto: string): string {
  return `Você ajuda empreendedores iniciantes a escrever o rascunho do sumário executivo do plano de negócios.

Projeto: ${cortar(nomeProjeto, 120)}
O que a pessoa escreveu nos módulos (formato modulo.campo: texto):
${contexto || '(quase nada preenchido ainda)'}

Tarefa: escreva em português do Brasil um rascunho de sumário executivo com até 180 palavras, em 2 ou 3 parágrafos: o que o negócio faz e para quem, o problema e por que a solução é melhor, e o que o negócio precisa (capital, parcerias) se isso estiver escrito.
Regras:
- Use só o que está acima. Não invente números de mercado, faturamento, nomes nem dados.
- Onde faltar algo importante, escreva entre colchetes o que a pessoa precisa completar, ex.: "[a completar: tamanho do mercado]".
- Tom direto, sem adjetivos de propaganda.`;
}

export function promptRiscos(nomeProjeto: string, contexto: string, existentes: string[]): string {
  const lista = existentes.length ? existentes.map((t) => `- ${cortar(t, 150)}`).join('\n') : '(nenhum)';
  return `Você ajuda empreendedores iniciantes a identificar riscos do próprio negócio.

Projeto: ${cortar(nomeProjeto, 120)}
O que a pessoa escreveu nos módulos (formato modulo.campo: texto):
${contexto || '(quase nada preenchido ainda)'}

Riscos que ela já listou (não repita):
${lista}

Tarefa: proponha até 5 riscos específicos deste negócio, em português do Brasil.
- "risco": frase curta, com até 15 palavras, descrevendo o que pode dar errado.
- "motivo": uma frase dizendo em qual parte do que ela escreveu o risco se baseia.
Regras:
- Baseie-se só no que está escrito. Não invente números, leis, nomes de empresas nem dados.
- Não dê notas de gravidade, urgência ou tendência: quem pontua é a pessoa.
- Evite riscos genéricos que valem para qualquer empresa (ex.: "crise econômica") se houver riscos específicos.`;
}
