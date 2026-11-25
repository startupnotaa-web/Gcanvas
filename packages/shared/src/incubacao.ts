/**
 * Modo Incubação: acompanhamento de uma turma nos cinco eixos do modelo CERNE
 * (empreendedor, tecnologia, mercado, gestão e capital).
 *
 * Regras que valem para dados reais e de demonstração:
 * - a maturidade de um eixo vem só de notas lançadas por mentores (1 a 5);
 *   a plataforma não atribui notas sozinha;
 * - toda nota precisa de justificativa e de pelo menos uma evidência;
 * - a meta mínima sobe a cada semestre (50, 60, 70 e 80%).
 */

import { lerHipoteses, resumirHipoteses } from './hipoteses';
import { avaliarEstagio, ESTAGIOS_STARTUP, MODULO_ESTAGIO } from './estagio';

export type Eixo = 'empreendedor' | 'tecnologia' | 'mercado' | 'gestao' | 'capital';

export const EIXOS: { id: Eixo; nome: string; pergunta: string }[] = [
  { id: 'empreendedor', nome: 'Empreendedor', pergunta: 'A equipe tem as competências e a dedicação que o negócio pede?' },
  { id: 'tecnologia', nome: 'Tecnologia', pergunta: 'A solução funciona e pode ser produzida e mantida?' },
  { id: 'mercado', nome: 'Mercado', pergunta: 'Há evidência de que clientes têm o problema e pagariam pela solução?' },
  { id: 'gestao', nome: 'Gestão', pergunta: 'O negócio tem processos, metas e controle financeiro?' },
  { id: 'capital', nome: 'Capital', pergunta: 'O negócio sabe quanto precisa, de onde virá e como vai usar?' },
];

/** Meta mínima de maturidade geral por semestre de incubação. */
export const METAS_SEMESTRE = [50, 60, 70, 80] as const;

export function metaDoSemestre(semestre: number): number {
  const i = Math.min(Math.max(Math.round(semestre), 1), METAS_SEMESTRE.length) - 1;
  return METAS_SEMESTRE[i];
}

export interface NotaMentor {
  id: string;
  projetoId: string;
  eixo: Eixo;
  /** 1 a 5. */
  nota: number;
  justificativa: string;
  /** O que sustenta a nota: hipóteses, entrevistas, documentos. Sem dados pessoais. */
  evidencias: string[];
  mentor: string;
  /** AAAA-MM-DD */
  data: string;
}

export interface Entregavel {
  nome: string;
  feito: boolean;
}

export interface ProjetoTurma {
  id: string;
  nome: string;
  setor: string;
  /** Uma frase sobre o negócio. */
  resumo: string;
  hipoteses: { validadas: number; descartadas: number; emTeste: number };
  entrevistas: number;
  entregaveis: Entregavel[];
  ultimaMentoria: string;
  /** Dúvidas levadas ao Mentor IA desde a última mentoria. */
  duvidasMentorIa: string[];
  /** Dias desde a última alteração no projeto (só em turmas reais). */
  diasSemAtualizar?: number;
  /** Estágio comprovado (só em turmas reais). */
  estagio?: string;
  /** Quem criou o projeto (só em turmas reais). */
  dono?: string;
}

export interface Turma {
  id: string;
  nome: string;
  programa: string;
  semestre: number;
  etapa: number;
  totalEtapas: number;
  demonstracao: boolean;
  projetos: ProjetoTurma[];
  notas: NotaMentor[];
  mentoriasNoMes: number;
}

export type Situacao = 'na_meta' | 'atencao' | 'abaixo' | 'sem_notas';

export const SITUACAO: Record<Situacao, string> = {
  na_meta: 'na meta',
  atencao: 'na meta, com eixo fraco',
  abaixo: 'abaixo da meta',
  sem_notas: 'sem notas ainda',
};

/** Converte nota 1 a 5 em percentual (5 = 100%). */
export function notaParaPct(nota: number): number {
  const n = Math.min(Math.max(nota, 1), 5);
  return Math.round((n / 5) * 100);
}

/** Erros de uma nota antes de lançar. Lista vazia = pode lançar. */
export function validarNota(n: Pick<NotaMentor, 'nota' | 'justificativa' | 'evidencias' | 'mentor'>): string[] {
  const erros: string[] = [];
  if (!Number.isInteger(n.nota) || n.nota < 1 || n.nota > 5) erros.push('Escolha uma nota de 1 a 5.');
  if (n.justificativa.trim().length < 20) erros.push('Explique a nota em pelo menos uma frase (20 caracteres).');
  if (n.evidencias.filter((e) => e.trim()).length === 0) erros.push('Indique pelo menos uma evidência que sustente a nota.');
  if (!n.mentor.trim()) erros.push('Informe quem está lançando a nota.');
  return erros;
}

/** Nota vigente de um eixo: a mais recente de cada mentor, em média. */
export function notasVigentes(notas: NotaMentor[], projetoId: string, eixo: Eixo): NotaMentor[] {
  const porMentor = new Map<string, NotaMentor>();
  for (const n of notas) {
    if (n.projetoId !== projetoId || n.eixo !== eixo) continue;
    const atual = porMentor.get(n.mentor);
    if (!atual || n.data >= atual.data) porMentor.set(n.mentor, n);
  }
  return [...porMentor.values()].sort((a, b) => b.data.localeCompare(a.data));
}

export function maturidadeEixo(notas: NotaMentor[], projetoId: string, eixo: Eixo): number | null {
  const v = notasVigentes(notas, projetoId, eixo);
  if (v.length === 0) return null;
  return Math.round(v.reduce((s, n) => s + notaParaPct(n.nota), 0) / v.length);
}

export interface Maturidade {
  eixos: Record<Eixo, number | null>;
  geral: number | null;
  situacao: Situacao;
  /** Eixo mais fraco, se estiver bem abaixo da meta. */
  eixoFraco: Eixo | null;
}

/** Margem abaixo da meta a partir da qual um eixo pede atenção, mesmo com a média na meta. */
export const MARGEM_ATENCAO = 15;

export function maturidade(notas: NotaMentor[], projetoId: string, meta: number): Maturidade {
  const eixos = Object.fromEntries(EIXOS.map((e) => [e.id, maturidadeEixo(notas, projetoId, e.id)])) as Record<Eixo, number | null>;
  const valores = EIXOS.map((e) => eixos[e.id]).filter((v): v is number => v !== null);
  if (valores.length === 0) return { eixos, geral: null, situacao: 'sem_notas', eixoFraco: null };
  // Eixo sem nota conta como zero na média geral: maturidade não comprovada.
  const geral = Math.round(EIXOS.reduce((s, e) => s + (eixos[e.id] ?? 0), 0) / EIXOS.length);
  let eixoFraco: Eixo | null = null;
  let menor = Infinity;
  for (const e of EIXOS) {
    const v = eixos[e.id] ?? 0;
    if (v < menor) { menor = v; eixoFraco = e.id; }
  }
  const fraco = menor < meta - MARGEM_ATENCAO;
  const situacao: Situacao = geral < meta ? 'abaixo' : fraco ? 'atencao' : 'na_meta';
  return { eixos, geral, situacao, eixoFraco: fraco ? eixoFraco : null };
}

export interface ResumoTurma {
  ativos: number;
  naMeta: number;
  atencao: number;
  semNotas: number;
}

export function resumoTurma(t: Turma): ResumoTurma {
  const meta = metaDoSemestre(t.semestre);
  const r: ResumoTurma = { ativos: t.projetos.length, naMeta: 0, atencao: 0, semNotas: 0 };
  for (const p of t.projetos) {
    const s = maturidade(t.notas, p.id, meta).situacao;
    if (s === 'na_meta') r.naMeta++;
    else if (s === 'sem_notas') r.semNotas++;
    else r.atencao++;
  }
  return r;
}

/**
 * Dossiê para a próxima mentoria, montado só com o que está registrado
 * (sem IA, sem inferência): progresso, pendências e dúvidas recorrentes.
 */
/** A partir de quantos dias sem alteração o projeto aparece como parado. */
export const DIAS_PARADO = 14;

export function dossie(t: Turma, projetoId: string): { titulo: string; linhas: string[] } {
  const p = t.projetos.find((x) => x.id === projetoId);
  if (!p) return { titulo: 'Projeto não encontrado', linhas: [] };
  const meta = metaDoSemestre(t.semestre);
  const m = maturidade(t.notas, p.id, meta);
  const plural = (n: number, s: string, pl: string) => `${n} ${n === 1 ? s : pl}`;
  const linhas: string[] = [];
  linhas.push(p.ultimaMentoria ? `Última nota de mentor: ${dataBr(p.ultimaMentoria)}.` : 'Nenhuma nota de mentor registrada ainda.');
  if (p.estagio) linhas.push(`Estágio comprovado: ${p.estagio}.`);
  if (p.diasSemAtualizar !== undefined && p.diasSemAtualizar >= DIAS_PARADO) {
    linhas.push(`Sem alterações no projeto há ${p.diasSemAtualizar} dias.`);
  }
  linhas.push(
    `Até agora: ${plural(p.hipoteses.validadas, 'hipótese validada', 'hipóteses validadas')}, ` +
      `${plural(p.hipoteses.descartadas, 'descartada', 'descartadas')} e ${plural(p.hipoteses.emTeste, 'em teste', 'em teste')}; ` +
      `${plural(p.entrevistas, 'entrevista registrada', 'entrevistas registradas')}.`,
  );
  if (m.geral === null) linhas.push('Nenhum mentor lançou nota ainda.');
  else linhas.push(`Maturidade geral ${m.geral}% para meta de ${meta}% (${SITUACAO[m.situacao]}).`);
  const semNota = EIXOS.filter((e) => m.eixos[e.id] === null).map((e) => e.nome.toLowerCase());
  if (semNota.length) linhas.push(`Eixos sem nota: ${semNota.join(', ')}.`);
  if (m.eixoFraco) {
    const e = EIXOS.find((x) => x.id === m.eixoFraco)!;
    linhas.push(`Eixo que pede atenção: ${e.nome.toLowerCase()} (${m.eixos[e.id] ?? 0}%). ${e.pergunta}`);
  }
  const pend = p.entregaveis.filter((e) => !e.feito).map((e) => e.nome);
  if (pend.length) linhas.push(`Entregáveis pendentes${t.demonstracao ? ` da etapa ${t.etapa}` : ''}: ${pend.join('; ')}.`);
  const contagem = new Map<string, number>();
  for (const d of p.duvidasMentorIa) contagem.set(d, (contagem.get(d) ?? 0) + 1);
  const recorrentes = [...contagem.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
  if (recorrentes.length) {
    linhas.push(`Dúvida levada ao Mentor IA mais de uma vez: ${recorrentes.map(([d, n]) => `${d} (${n}×)`).join('; ')}.`);
  }
  return { titulo: `Dossiê para a próxima mentoria · ${p.nome}`, linhas };
}

function dataBr(iso: string): string {
  const [a, m, d] = iso.split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

/* ---------- Turma de demonstração (dados fictícios) ---------- */

const ent = (feitos: number): Entregavel[] =>
  ['Roteiro de entrevistas', 'Lean Canvas atualizado', 'Quadro de Validação de Hipóteses', 'Relatório de validação do problema'].map(
    (nome, i) => ({ nome, feito: i < feitos }),
  );

type Linha = [Eixo, number, string, string[], string, string];

function notasDe(projetoId: string, linhas: Linha[]): NotaMentor[] {
  return linhas.map(([eixo, nota, justificativa, evidencias, mentor, data], i) => ({
    id: `demo-${projetoId}-${i}`,
    projetoId,
    eixo,
    nota,
    justificativa,
    evidencias,
    mentor,
    data,
  }));
}

/** Mentores fictícios, identificados pela função. */
const M = {
  emp: 'Mentora de pessoas',
  tec: 'Mentor de tecnologia',
  mer: 'Mentora de mercado',
  ges: 'Mentor de gestão',
  cap: 'Mentora de capital',
};

/** Turma fictícia para demonstrar o Modo Incubação. Nenhum dado é real. */
export function turmaDemonstracao(): Turma {
  return {
    id: 'demo-2027-1',
    nome: 'Turma 2027.1',
    programa: 'Startup Lab · pré-incubação',
    semestre: 1,
    etapa: 3,
    totalEtapas: 10,
    demonstracao: true,
    mentoriasNoMes: 11,
    projetos: [
      {
        id: 'safra-atenta', nome: 'Safra Atenta', setor: 'AgriTech',
        resumo: 'IA que detecta pragas em fotos da lavoura feitas no celular, vendida a cooperativas.',
        hipoteses: { validadas: 3, descartadas: 1, emTeste: 2 }, entrevistas: 12, entregaveis: ent(2), ultimaMentoria: '2026-11-07',
        duvidasMentorIa: ['como precificar a assinatura', 'como precificar a assinatura', 'como precificar a assinatura', 'LGPD em fotos de propriedades'],
      },
      {
        id: 'agro-rastreio', nome: 'Agro Rastreio', setor: 'AgriTech',
        resumo: 'Rastreio de lotes de cacau do produtor ao comprador.',
        hipoteses: { validadas: 2, descartadas: 2, emTeste: 1 }, entrevistas: 9, entregaveis: ent(3), ultimaMentoria: '2026-11-10',
        duvidasMentorIa: ['certificação de origem'],
      },
      {
        id: 'farmacia-viva', nome: 'Farmácia Viva', setor: 'HealthTech',
        resumo: 'Gestão de hortos de plantas medicinais para prefeituras.',
        hipoteses: { validadas: 2, descartadas: 0, emTeste: 3 }, entrevistas: 7, entregaveis: ent(2), ultimaMentoria: '2026-11-04',
        duvidasMentorIa: ['venda para o setor público', 'venda para o setor público'],
      },
      {
        id: 'biofertilizante', nome: 'Biofertilizante', setor: 'Bioeconomia',
        resumo: 'Biofertilizante feito de resíduo da mandioca.',
        hipoteses: { validadas: 2, descartadas: 1, emTeste: 1 }, entrevistas: 8, entregaveis: ent(3), ultimaMentoria: '2026-11-12',
        duvidasMentorIa: ['registro no Ministério da Agricultura'],
      },
      {
        id: 'turismo-local', nome: 'Turismo de Base Local', setor: 'Turismo',
        resumo: 'Roteiros guiados por moradores de comunidades do Recôncavo.',
        hipoteses: { validadas: 1, descartadas: 1, emTeste: 2 }, entrevistas: 10, entregaveis: ent(1), ultimaMentoria: '2026-11-03',
        duvidasMentorIa: [],
      },
      {
        id: 'robotica-edu', nome: 'Robótica Educativa', setor: 'EdTech',
        resumo: 'Kits de robótica de baixo custo para escolas públicas.',
        hipoteses: { validadas: 0, descartadas: 1, emTeste: 2 }, entrevistas: 3, entregaveis: ent(1), ultimaMentoria: '2026-10-28',
        duvidasMentorIa: ['quem compra: escola ou secretaria?', 'quem compra: escola ou secretaria?'],
      },
    ],
    notas: [
      ...notasDe('safra-atenta', [
        ['empreendedor', 4, 'Equipe complementar: agrônoma e desenvolvedor dedicados meio período.', ['Termo de dedicação da equipe', 'Currículos no módulo Equipe'], M.emp, '2026-11-18'],
        ['tecnologia', 3, 'Protótipo reconhece três pragas com fotos de teste; falta testar em campo.', ['Relatório do protótipo', 'Hipótese de solução em teste'], M.tec, '2026-11-19'],
        ['mercado', 3, 'Problema validado com produtores; cooperativas ainda não receberam proposta.', ['3 hipóteses validadas', '12 entrevistas registradas'], M.mer, '2026-11-21'],
        ['gestao', 3, 'Plano financeiro no nível essencial preenchido; sem rotina de metas ainda.', ['Plano financeiro (essencial)'], M.ges, '2026-11-15'],
        ['capital', 2, 'Sabe quanto precisa, mas ainda não mapeou editais adequados.', ['Necessidade de capital no plano financeiro'], M.cap, '2026-11-14'],
      ]),
      ...notasDe('agro-rastreio', [
        ['empreendedor', 3, 'Fundador dedicado; falta alguém com experiência comercial.', ['Módulo Equipe'], M.emp, '2026-11-11'],
        ['tecnologia', 4, 'Rastreio por QR já usado por dois produtores em teste.', ['Registro de teste com 2 produtores'], M.tec, '2026-11-12'],
        ['mercado', 3, 'Compradores confirmaram interesse; preço ainda não testado.', ['9 entrevistas', '2 hipóteses validadas'], M.mer, '2026-11-13'],
        ['gestao', 3, 'Controle de custos simples em planilha.', ['Plano financeiro (essencial)'], M.ges, '2026-11-10'],
        ['capital', 2, 'Sem estimativa de quanto precisa para o primeiro ano.', ['Plano financeiro incompleto'], M.cap, '2026-11-10'],
      ]),
      ...notasDe('farmacia-viva', [
        ['empreendedor', 3, 'Equipe engajada, com uma pessoa saindo no fim do semestre.', ['Módulo Equipe'], M.emp, '2026-11-05'],
        ['tecnologia', 2, 'Ainda sem protótipo do sistema de gestão do horto.', ['Hipótese de solução não testada'], M.tec, '2026-11-06'],
        ['mercado', 3, 'Duas secretarias de saúde confirmaram o problema.', ['7 entrevistas', '2 hipóteses validadas'], M.mer, '2026-11-08'],
        ['gestao', 3, 'Cronograma da etapa cumprido.', ['Entregáveis da etapa 2'], M.ges, '2026-11-04'],
        ['capital', 2, 'Depende de compra pública; prazo de pagamento não considerado.', ['Plano financeiro (essencial)'], M.cap, '2026-11-04'],
      ]),
      ...notasDe('biofertilizante', [
        ['empreendedor', 3, 'Pesquisadora com domínio técnico; falta dedicação integral.', ['Termo de dedicação'], M.emp, '2026-11-12'],
        ['tecnologia', 4, 'Lote piloto produzido e analisado em laboratório.', ['Laudo do lote piloto'], M.tec, '2026-11-13'],
        ['mercado', 3, 'Produtores testaram e voltariam a usar.', ['8 entrevistas'], M.mer, '2026-11-14'],
        ['gestao', 2, 'Sem controle de custos de produção.', ['Plano financeiro em branco'], M.ges, '2026-11-12'],
        ['capital', 2, 'Necessidade de capital não estimada.', ['Plano financeiro em branco'], M.cap, '2026-11-12'],
      ]),
      ...notasDe('turismo-local', [
        ['empreendedor', 3, 'Lideranças comunitárias envolvidas desde o início.', ['Atas de reunião com a comunidade'], M.emp, '2026-11-04'],
        ['tecnologia', 3, 'Agendamento por formulário funciona para o volume atual.', ['Registro de 4 roteiros vendidos'], M.tec, '2026-11-04'],
        ['mercado', 3, 'Primeiras vendas a turistas de fim de semana.', ['4 vendas registradas', '10 entrevistas'], M.mer, '2026-11-05'],
        ['gestao', 3, 'Divisão de receita com a comunidade definida.', ['Acordo de repartição'], M.ges, '2026-11-03'],
        ['capital', 2, 'Sem plano de investimento para transporte.', ['Plano financeiro (essencial)'], M.cap, '2026-11-03'],
      ]),
      ...notasDe('robotica-edu', [
        ['empreendedor', 3, 'Equipe de estudantes motivada, com pouca disponibilidade.', ['Módulo Equipe'], M.emp, '2026-10-29'],
        ['tecnologia', 2, 'Kit montado, mas sem material didático.', ['Fotos do protótipo'], M.tec, '2026-10-29'],
        ['mercado', 1, 'Ainda não está claro quem decide a compra; poucas entrevistas.', ['3 entrevistas', '1 hipótese descartada'], M.mer, '2026-10-30'],
        ['gestao', 2, 'Sem cronograma da etapa.', ['Entregáveis atrasados'], M.ges, '2026-10-28'],
        ['capital', 2, 'Custo do kit calculado; venda ainda não modelada.', ['Planilha de custo do kit'], M.cap, '2026-10-28'],
      ]),
    ],
  };
}

/* ---------- Turma real (piloto): projetos que convidaram a pessoa como mentora ---------- */

export const MODULO_INCUBACAO = 'incubacao';

/** Lê as notas guardadas no módulo "incubacao" de um projeto, descartando o que não tiver o formato certo. */
export function lerNotasMentor(campos: unknown, projetoId: string): NotaMentor[] {
  const lista = (campos as { notas?: unknown } | null)?.notas;
  if (!Array.isArray(lista)) return [];
  const eixos = new Set(EIXOS.map((e) => e.id));
  return lista
    .filter((n: any) => n && eixos.has(n.eixo) && Number.isInteger(n.nota) && typeof n.justificativa === 'string' && Array.isArray(n.evidencias))
    .map((n: any) => ({
      id: String(n.id),
      projetoId,
      eixo: n.eixo as Eixo,
      nota: n.nota,
      justificativa: n.justificativa,
      evidencias: n.evidencias.map(String),
      mentor: String(n.mentor ?? ''),
      data: String(n.data ?? ''),
    }));
}

export interface ModuloResumo {
  campos: unknown;
  pct: number;
  atualizadoEm: string;
}

export interface DadosProjetoReal {
  id: string;
  nome: string;
  setor: string;
  dono: string;
  atualizadoEm: string;
  modulos: Record<string, ModuloResumo>;
}

/** Entregáveis do piloto, verificados com o que está preenchido na plataforma. */
export function entregaveisPiloto(m: Record<string, ModuloResumo>): Entregavel[] {
  const pct = (k: string) => m[k]?.pct ?? 0;
  const hip = resumirHipoteses(lerHipoteses(m.hipoteses?.campos));
  return [
    { nome: 'Ideação preenchida', feito: pct('ideacao') >= 80 },
    { nome: 'Avaliação estratégica (FOFA)', feito: pct('swot') >= 75 },
    { nome: 'Modelo de negócio preenchido', feito: pct('gerenciais') >= 75 },
    { nome: 'Três hipóteses com evidência', feito: hip.comEvidencia >= 3 },
    { nome: 'Plano financeiro essencial', feito: pct('pn_financeiro') >= 100 },
  ];
}

/** Monta o projeto da turma a partir dos dados reais. As conversas com o Mentor IA não são expostas. */
export function projetoDaTurma(d: DadosProjetoReal, hoje: Date = new Date()): { projeto: ProjetoTurma; notas: NotaMentor[] } {
  const lista = lerHipoteses(d.modulos.hipoteses?.campos).filter((h) => !h.pendente);
  const notas = lerNotasMentor(d.modulos[MODULO_INCUBACAO]?.campos, d.id);
  const ultimaNota = notas.map((n) => n.data).sort().pop() ?? '';
  const datas = [d.atualizadoEm, ...Object.entries(d.modulos).filter(([k]) => k !== MODULO_INCUBACAO).map(([, v]) => v.atualizadoEm)]
    .map((x) => Date.parse(x))
    .filter((x) => Number.isFinite(x));
  const ultima = datas.length ? Math.max(...datas) : hoje.getTime();
  const estagio = avaliarEstagio({
    hipoteses: d.modulos.hipoteses?.campos,
    pmf: d.modulos.pmf?.campos,
    estagio: d.modulos[MODULO_ESTAGIO]?.campos,
  });
  return {
    notas,
    projeto: {
      id: d.id,
      nome: d.nome,
      setor: d.setor,
      resumo: resumoDaIdeacao(d.modulos.ideacao?.campos),
      hipoteses: {
        validadas: lista.filter((h) => h.status === 'validada').length,
        descartadas: lista.filter((h) => h.status === 'invalidada').length,
        emTeste: lista.filter((h) => h.status === 'em_teste').length,
      },
      entrevistas: lista.reduce((s, h) => s + h.evidencias.filter((e) => e.tipo === 'entrevista').length, 0),
      entregaveis: entregaveisPiloto(d.modulos),
      ultimaMentoria: ultimaNota,
      duvidasMentorIa: [],
      diasSemAtualizar: Math.max(0, Math.floor((hoje.getTime() - ultima) / 86_400_000)),
      estagio: ESTAGIOS_STARTUP.find((e) => e.id === estagio.atual)?.nome ?? estagio.atual,
      dono: d.dono,
    },
  };
}

function resumoDaIdeacao(campos: unknown): string {
  const c = (campos ?? {}) as Record<string, unknown>;
  for (const k of ['ofertaValor', 'solucoes', 'problemas', 'cenarios']) {
    const v = c[k];
    if (typeof v === 'string' && v.trim()) return v.trim().split('\n')[0].slice(0, 200);
  }
  return 'Ideação ainda não preenchida.';
}

/** Turma real do piloto, montada com os projetos que convidaram a pessoa como mentora. */
export function turmaReal(dados: DadosProjetoReal[], hoje: Date = new Date()): Turma {
  const itens = dados.map((d) => projetoDaTurma(d, hoje));
  return {
    id: 'minha-turma',
    nome: 'Minha turma',
    programa: 'Projetos que convidaram você como mentor',
    semestre: 1,
    etapa: 1,
    totalEtapas: 1,
    demonstracao: false,
    projetos: itens.map((i) => i.projeto),
    notas: itens.flatMap((i) => i.notas),
    mentoriasNoMes: itens.flatMap((i) => i.notas).filter((n) => n.data.slice(0, 7) === hoje.toISOString().slice(0, 7)).length,
  };
}
