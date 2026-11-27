/**
 * Prompt do pitch e checagem dos números. Separados do SDK para serem testáveis.
 * Regras: a IA escreve os slides e o roteiro só com o que a pessoa registrou; números só os fornecidos;
 * onde faltar algo, "[a completar: …]"; não dá nota nem diz se o negócio é bom: quem avalia é a banca.
 */
import type { FormatoPitch, LacunaPitch } from '@gcanvas/shared';

const cortar = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

export function promptPitch(
  nomeProjeto: string,
  formato: FormatoPitch,
  contexto: string,
  fatos: string[],
  lacunas: LacunaPitch[],
): string {
  const estrutura = formato.estrutura.map((p) => `${p.numero}. ${p.titulo}: ${p.descricao}`).join('\n');
  const listaFatos = fatos.length ? fatos.map((f) => `- ${f}`).join('\n') : '- (nenhum registro de evidência)';
  const listaLacunas = lacunas.length ? lacunas.map((l) => `- ${l.texto}`).join('\n') : '- (nenhuma)';
  const bullets = formato.duracaoMin <= 3 ? 'no máximo 3 itens curtos' : 'de 2 a 4 itens curtos';
  return `Você ajuda estudantes universitários a preparar o pitch do próprio projeto para uma banca.

Projeto: ${cortar(nomeProjeto, 120)}
Formato: ${formato.nome}, ${formato.duracaoMin} minuto(s), ${formato.slidesCount} slide(s).
Estrutura, nesta ordem:
${estrutura}

O que a equipe escreveu nos módulos (formato modulo.campo: texto):
${contexto || '(quase nada preenchido ainda)'}

Fatos calculados pela plataforma a partir das evidências registradas (os ÚNICOS números de tração e validação que você pode usar):
${listaFatos}

O que ainda falta nos módulos:
${listaLacunas}

Tarefa, em português do Brasil:
- "slides": exatamente ${formato.slidesCount}, na ordem da estrutura. Cada um com "titulo" (curto, pode adaptar o da estrutura), "bullets" (${bullets}, frases que caberiam num slide) e "notas" (o roteiro de fala do slide, em primeira pessoa do plural, para caber no tempo do formato).
- Em cada slide, "dica": uma sugestão curta para deixar o slide mais forte, apontando o que falta ou o que mostrar (ex.: uma foto, um depoimento real, um gráfico com os números registrados). Vazio se não houver.
- "elevatorPitch": duas ou três frases que a equipe possa falar em 30 segundos.
- "perguntasBanca": 5 perguntas que uma banca provavelmente faria a este projeto, priorizando o que está fraco ou ausente nos módulos.

Regras:
- Use só o que está escrito acima. Não invente números, clientes, parcerias, prêmios, nomes nem dados de mercado.
- Números de tração e validação: use só os dos fatos calculados. Se um slide pedir algo que não existe (ex.: crescimento mês a mês, faturamento), escreva "[a completar: …]" dizendo o que falta, em vez de inventar.
- Se o projeto ainda está em Ideação ou Validação, apresente a tração como evidências e aprendizados (entrevistas, hipóteses validadas, pivôs), não como crescimento.
- Não dê notas, pontuações nem diga se o negócio é bom ou ruim: quem avalia é a banca.
- Tom direto, sem adjetivos de propaganda ("revolucionário", "disruptivo", "único").`;
}

/** Números (com vírgula, ponto ou %) que aparecem no texto. */
function numeros(texto: string): string[] {
  const achados = texto.match(/\d+(?:[.,]\d+)*%?/g) ?? [];
  return achados.map((n) => n.replace(/%$/, ''));
}

/**
 * Números dos slides que não aparecem em nenhuma fonte (módulos, fatos, estrutura do formato).
 * Rede de segurança determinística: a tela pede para a pessoa conferir cada um.
 */
export function numerosSemOrigem(textosGerados: string[], fontes: string[]): string[] {
  const fonte = fontes.join('\n');
  const conhecidos = new Set(numeros(fonte));
  // também aceita o número sem separador de milhar (ex.: "12000" e "12.000")
  for (const n of [...conhecidos]) conhecidos.add(n.replace(/\./g, ''));
  const suspeitos = new Set<string>();
  for (const t of textosGerados) {
    for (const n of numeros(t)) {
      if (n.length === 1) continue; // 1 a 9: contagens e ordinais do próprio texto ("3 passos")
      if (!conhecidos.has(n) && !conhecidos.has(n.replace(/\./g, ''))) suspeitos.add(n);
    }
  }
  return [...suspeitos].slice(0, 10);
}
