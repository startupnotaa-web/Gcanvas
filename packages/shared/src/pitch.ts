/**
 * Evidências do pitch, calculadas sem IA a partir do que o projeto registrou. Servem a dois fins:
 * (1) dar à IA os únicos números que ela pode usar nos slides; (2) mostrar à pessoa, na tela do pitch,
 * o que sustenta cada parte e o que a banca vai perguntar sem que haja resposta nos módulos.
 */
import { ESTAGIOS_STARTUP, avaliarEstagio } from './estagio';
import { lerHipoteses, resumirHipoteses, type CategoriaHipotese } from './hipoteses';
import { lerMercado } from './mercado';

export type SecaoPitch =
  | 'problema'
  | 'cliente'
  | 'solucao'
  | 'mercado'
  | 'concorrencia'
  | 'modelo'
  | 'tracao'
  | 'equipe'
  | 'pedido'
  | 'sintese';

export const NOME_SECAO: Record<SecaoPitch, string> = {
  problema: 'Problema',
  cliente: 'Cliente',
  solucao: 'Solução',
  mercado: 'Mercado',
  concorrencia: 'Concorrência',
  modelo: 'Modelo de receita',
  tracao: 'Tração e evidências',
  equipe: 'Equipe',
  pedido: 'Pedido (o que vocês buscam)',
  sintese: 'Mensagem central',
};

/**
 * Onde a pessoa resolve a lacuna. "canvas/x" e "pn/x" são módulos; "hipoteses" e "mercado" são páginas.
 * A tela converte em link.
 */
export type DestinoLacuna =
  | 'hipoteses'
  | 'mercado'
  | `canvas/${'ideacao' | 'gerenciais' | 'kpi' | 'canvas'}`
  | `pn/${'pn_mercado' | 'pn_financeiro' | 'pn_marketing' | 'pn_empresa'}`;

export interface LacunaPitch {
  secao: SecaoPitch;
  /** O que falta, dito como a banca perguntaria. */
  texto: string;
  destino: DestinoLacuna;
}

export interface EvidenciasPitch {
  estagio: { nome: string; indice: number; proximo: string | null; pendentes: string[] };
  hipoteses: { total: number; validadas: number; invalidadas: number; emTeste: number; comEvidencia: number };
  /** Registros de evidência por tipo (uma mesma entrevista pode apoiar mais de uma hipótese). */
  registros: { entrevistas: number; testes: number; vendas: number; dados: number };
  validadas: { categoria: CategoriaHipotese; texto: string }[];
  pivos: { hipotese: string; aprendizado: string }[];
  metricaPrincipal: string;
  briefing: string;
  concorrentes: number;
  /** Estratégia genérica escolhida no Plano de marketing (vazio se não escolhida). */
  estrategia: string;
  /** Critérios VRIO atendidos (de 4), ou null se ainda não respondidos. */
  vrioAtendidos: number | null;
  /** Forças de Porter em alta intensidade (de 5), ou null se ainda não avaliadas. */
  forcasAltas: number | null;
  lacunas: LacunaPitch[];
}

/** Chaves das avaliações estratégicas (páginas pn_mercado, pn_empresa e pn_marketing). */
export const FORCAS_PORTER = ['forca_rivalidade', 'forca_entrantes', 'forca_substitutos', 'forca_fornecedores', 'forca_clientes'] as const;
export const CRITERIOS_VRIO = ['vrio_valioso', 'vrio_raro', 'vrio_imitacao', 'vrio_organizacao'] as const;

type Modulos = Record<string, { campos?: unknown } | undefined>;

const txt = (modulos: Modulos, modulo: string, campo: string): string => {
  const c = modulos[modulo]?.campos as Record<string, unknown> | undefined;
  const v = c?.[campo];
  return typeof v === 'string' ? v.trim() : '';
};

export function resumirEvidenciasPitch(modulos: Modulos): EvidenciasPitch {
  const lista = lerHipoteses(modulos.hipoteses?.campos);
  const aceitas = lista.filter((h) => !h.pendente);
  const r = resumirHipoteses(lista);
  const av = avaliarEstagio({ hipoteses: modulos.hipoteses?.campos, pmf: modulos.pmf?.campos, estagio: modulos.estagio?.campos });

  const registros = { entrevistas: 0, testes: 0, vendas: 0, dados: 0 };
  for (const h of aceitas) {
    for (const e of h.evidencias) {
      if (e.tipo === 'entrevista') registros.entrevistas++;
      else if (e.tipo === 'teste') registros.testes++;
      else if (e.tipo === 'venda') registros.vendas++;
      else if (e.tipo === 'dado') registros.dados++;
    }
  }

  const validadas = aceitas
    .filter((h) => h.status === 'validada')
    .slice(0, 6)
    .map((h) => ({ categoria: h.categoria, texto: h.texto.trim() }));
  const pivos = aceitas
    .filter((h) => h.status === 'invalidada' && (h.aprendizado ?? '').trim())
    .slice(0, 3)
    .map((h) => ({ hipotese: h.texto.trim(), aprendizado: (h.aprendizado ?? '').trim() }));

  const mercado = lerMercado(modulos.mercado?.campos);
  const concorrentes = mercado.concorrentes.filter((c) => c.nome?.trim()).length;

  const estrategia = txt(modulos, 'pn_marketing', 'estrategia_generica');
  const vrioRespondidos = CRITERIOS_VRIO.filter((k) => txt(modulos, 'pn_empresa', k)).length;
  const vrioAtendidos = vrioRespondidos ? CRITERIOS_VRIO.filter((k) => txt(modulos, 'pn_empresa', k) === 'Sim').length : null;
  const forcasRespondidas = FORCAS_PORTER.filter((k) => txt(modulos, 'pn_mercado', k)).length;
  const forcasAltas = forcasRespondidas ? FORCAS_PORTER.filter((k) => txt(modulos, 'pn_mercado', k) === 'Alta').length : null;

  const metricaPrincipal = txt(modulos, 'kpi', 'metricaPrincipal');
  const briefing = txt(modulos, 'canvas', 'briefing');

  const lacunas: LacunaPitch[] = [];
  const falta = (secao: SecaoPitch, texto: string, destino: DestinoLacuna) => lacunas.push({ secao, texto, destino });

  if (!briefing) falta('sintese', 'Em uma frase, o que é o negócio e para quem? O briefing da Síntese do negócio ainda não foi escrito.', 'canvas/canvas');
  if (!txt(modulos, 'ideacao', 'problemas')) falta('problema', 'Que problema vocês resolvem? A Ideação ainda não descreve o problema.', 'canvas/ideacao');
  else if (r.validadasPorCategoria.problema === 0) falta('problema', 'Como vocês sabem que o problema existe? Nenhuma hipótese de problema foi validada com evidência.', 'hipoteses');
  if (!txt(modulos, 'gerenciais', 'segmentacao') && !txt(modulos, 'ideacao', 'publicoAlvo')) falta('cliente', 'Quem é o cliente? O público e o segmento ainda não foram descritos.', 'canvas/gerenciais');
  if (!txt(modulos, 'ideacao', 'solucoes')) falta('solucao', 'Como vocês resolvem o problema? A solução ainda não foi descrita na Ideação.', 'canvas/ideacao');
  else if (r.validadasPorCategoria.solucao === 0) falta('solucao', 'Que evidência mostra que a solução funciona para o cliente? Nenhuma hipótese de solução foi validada.', 'hipoteses');
  if (!txt(modulos, 'pn_mercado', 'tamanho')) falta('mercado', 'Qual é o tamanho do mercado? TAM, SAM e SOM ainda não foram informados.', 'pn/pn_mercado');
  if (concorrentes < 2 && !txt(modulos, 'pn_mercado', 'concorrentes')) falta('concorrencia', 'Quem mais resolve esse problema hoje? Menos de dois concorrentes ou alternativas foram mapeados.', 'mercado');
  if (!estrategia) falta('concorrencia', 'Qual estratégia de competição vocês seguem: custo, diferenciação ou foco? Ainda não foi escolhida.', 'pn/pn_marketing');
  if (vrioAtendidos === null) falta('concorrencia', 'O que vocês têm que o concorrente não copia facilmente? A vantagem competitiva ainda não foi avaliada.', 'pn/pn_empresa');
  if (!txt(modulos, 'gerenciais', 'fontesReceita')) falta('modelo', 'Como o negócio ganha dinheiro? "Como o dinheiro entra?" está sem resposta.', 'canvas/gerenciais');
  if (!metricaPrincipal) falta('tracao', 'Que número mostra que o negócio está dando certo? A métrica principal não foi definida.', 'canvas/kpi');
  if (registros.entrevistas === 0 && registros.testes === 0 && registros.vendas === 0) falta('tracao', 'Com quantos clientes vocês já conversaram ou testaram? Nenhuma evidência foi registrada no Quadro de Hipóteses.', 'hipoteses');
  if (!txt(modulos, 'gerenciais', 'time')) falta('equipe', 'Por que esta equipe? "Quem está no time hoje?" está sem resposta.', 'canvas/gerenciais');
  if (!txt(modulos, 'kpi', 'investimentos')) falta('pedido', 'Quanto vocês precisam e para quê? O investimento inicial não foi informado.', 'canvas/kpi');

  return {
    estagio: {
      nome: ESTAGIOS_STARTUP[av.indice].nome,
      indice: av.indice,
      proximo: av.proximo ? ESTAGIOS_STARTUP.find((e) => e.id === av.proximo)!.nome : null,
      pendentes: av.criterios.filter((c) => !c.ok).map((c) => c.texto),
    },
    hipoteses: {
      total: r.total,
      validadas: r.porStatus.validada,
      invalidadas: r.porStatus.invalidada,
      emTeste: r.porStatus.em_teste,
      comEvidencia: r.comEvidencia,
    },
    registros,
    validadas,
    pivos,
    metricaPrincipal,
    briefing,
    concorrentes,
    estrategia,
    vrioAtendidos,
    forcasAltas,
    lacunas,
  };
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Fatos em frases curtas: os únicos números que a IA pode usar no pitch. */
export function fatosDoPitch(e: EvidenciasPitch): string[] {
  const f: string[] = [];
  f.push(`Estágio atual, calculado pelas evidências registradas: ${e.estagio.nome}.`);
  if (e.hipoteses.total > 0) {
    f.push(
      `${plural(e.hipoteses.total, 'hipótese registrada', 'hipóteses registradas')}: ${plural(e.hipoteses.validadas, 'validada', 'validadas')}, ${plural(e.hipoteses.invalidadas, 'invalidada', 'invalidadas')}, ${e.hipoteses.emTeste} em teste.`,
    );
  }
  const { entrevistas, testes, vendas, dados } = e.registros;
  if (entrevistas + testes + vendas + dados > 0) {
    f.push(
      `Registros de evidência: ${plural(entrevistas, 'entrevista', 'entrevistas')}, ${plural(testes, 'teste', 'testes')}, ${plural(vendas, 'venda', 'vendas')}, ${plural(dados, 'dado', 'dados')}.`,
    );
  }
  for (const v of e.validadas) f.push(`Hipótese validada (${v.categoria}): ${v.texto}`);
  for (const p of e.pivos) f.push(`Pivô: a hipótese "${p.hipotese}" foi invalidada; aprendizado: ${p.aprendizado}`);
  if (e.metricaPrincipal) f.push(`Métrica principal e meta: ${e.metricaPrincipal}`);
  if (e.estrategia) f.push(`Estratégia genérica escolhida: ${e.estrategia}.`);
  if (e.vrioAtendidos !== null) f.push(`Critérios de vantagem competitiva (VRIO) atendidos: ${e.vrioAtendidos} de ${CRITERIOS_VRIO.length}.`);
  if (e.forcasAltas !== null) f.push(`Forças do setor em alta intensidade (Porter): ${e.forcasAltas} de ${FORCAS_PORTER.length}.`);
  if (e.concorrentes > 0) f.push(`${plural(e.concorrentes, 'concorrente ou alternativa mapeada', 'concorrentes ou alternativas mapeados')}.`);
  return f;
}
