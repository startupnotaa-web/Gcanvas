#!/usr/bin/env node
/**
 * Captura telas do painel autenticado em 375 e 1440 px e verifica a lateral.
 *
 * Pré-requisito: o Vite rodando (ex.: `npx vite --port 5199` em apps/web).
 *
 *   node scripts/capturar-painel.mjs [--api mock|real] [--url http://localhost:5199]
 *        [--out docs/design/screenshots/painel] [--only trecho1,trecho2] [--creds arquivo.json]
 *        [--axe caminho/axe.min.js]   (roda o axe-core, WCAG 2.1 A/AA, em cada tela e lista as violações)
 *
 * --api mock  (padrão): a API é SIMULADA no navegador (interceptação de /api/*) com dados de exemplo.
 * --api real: as chamadas vão à API de verdade (https://api.gcanvas.app). A API não libera CORS para
 *             localhost, então o Puppeteer faz de ponte: a requisição sai do Node e a resposta volta ao
 *             navegador. Exige --creds com {"email","senha","pid"} de uma conta de TESTE. O login é feito
 *             pela própria tela de Login (o que também testa o fluxo).
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');

const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};
const BASE = arg('url', 'http://localhost:5199');
const MODE = arg('api', 'mock');
const OUT = path.resolve(arg('out', 'docs/design/screenshots/painel'));
const ONLY = arg('only') ? arg('only').split(',') : null;
const CREDS = MODE === 'real' ? JSON.parse(readFileSync(arg('creds'), 'utf8')) : null;
const AXE = arg('axe') ? readFileSync(arg('axe'), 'utf8') : null;
const REAL_API = 'https://api.gcanvas.app';
mkdirSync(OUT, { recursive: true });

// ── Dados de exemplo (ilustrativos; só para as capturas) ──────────────────────
const PID = 'proj-marmitas';
const now = new Date().toISOString();
const modules = [
  { modulo: 'ideacao', pct_completo: 100, campos: {
    cenarios: 'Campus novo na zona leste, sem restaurante universitário; 3 mil alunos almoçam fora todo dia.',
    ofertaValor: 'Almoço saudável pelo preço do RU, sem fila e sem sair do campus.',
  } },
  { modulo: 'ideario', pct_completo: 50, campos: { missao: 'Alimentar quem estuda longe de casa.', visao: 'Estar em 5 campi até 2028.' } },
  { modulo: 'swot', pct_completo: 25, campos: { forcas: 'Parceria com o curso de Nutrição.' } },
  { modulo: 'kpi', pct_completo: 100, campos: { investimentos: 'R$ 12.000 em cozinha e embalagens', custos: 'Custos fixos de R$ 4.000 por mês', faturamento: 'R$ 18.000 por mês', lucro: '30% de margem' } },
  { modulo: 'pn_sumario', pct_completo: 20, campos: { resumo: 'Marmitas saudáveis para campi sem restaurante.' } },
  { modulo: 'pn_empresa', pct_completo: 50, campos: { historico: 'Nasceu em 2026 na cozinha de uma república.', juridico: 'MEI, sócio único.' } },
  { modulo: 'pn_financeiro', pct_completo: 100, campos: { investimento: '12000', receita: '18000', custos: '14000' } },
  { modulo: 'pn_risco', pct_completo: 33, campos: { riscos_gut: JSON.stringify([{ id: 'a1', risco: 'Fornecedor de hortaliças atrasa a entrega', g: 4, u: 3, t: 3 }, { id: 'a2', risco: 'Mudança nas regras da vigilância sanitária', g: 5, u: 2, t: 2 }]) } },
  { modulo: 'pmf', pct_completo: 67, campos: { seanEllis: { muito: 18, pouco: 12, nada: 5 }, nps: { promotores: 20, neutros: 10, detratores: 5 } } },
];
const project = { id: PID, nome: 'Marmitas RU', setor: 'Serviços', estagio: 'Ideacao', objetivo: 'Vender 300 marmitas por dia no primeiro campus até o fim do semestre.', updated_at: now, modules, members: [] };
const project2 = { id: 'proj-horta', nome: 'Horta Vertical', setor: 'Agtech', estagio: 'Validacao', objetivo: 'Validar a primeira unidade em um condomínio.', updated_at: now, modules: [{ modulo: 'ideacao', pct_completo: 50 }], members: [] };
const emptyProject = { ...project2, id: 'proj-vazio', nome: 'Projeto em branco', modules: [] };
const formats = [
  { id: 'sequoia', nome: 'Sequoia', slidesCount: 10, quandoUsar: 'Reunião formal com investidor de risco.' },
  { id: 'yc', nome: 'Y Combinator', slidesCount: 8, quandoUsar: 'Aplicação a aceleradoras e conversa curta.' },
  { id: 'airbnb', nome: 'Airbnb', slidesCount: 12, quandoUsar: 'Quando a história do problema é o centro.' },
];
const pitchContent = {
  score: 35,
  elevatorPitch: 'Marmitas RU entrega refeições saudáveis e acessíveis para estudantes em campi sem restaurante universitário, com o preço do RU e sem fila.',
  dimensoes: { time: 20, tracao: 10, clareza: 60, mercado: 40, defensabilidade: 25 },
  slidesGap: ['Faltam informações sobre a equipe.', 'Faltam dados de validação e tração.'],
  slides: [
    { numero: 1, titulo: 'Visão e propósito', bullets: ['Alimentar quem estuda longe de casa.', 'Refeições saudáveis, baratas e rápidas.'], notas: 'Abra com a rotina do aluno que não tem onde almoçar.', critica: 'Defina uma visão de expansão para além do campus piloto.' },
    { numero: 2, titulo: 'O problema', bullets: ['Campus sem restaurante universitário.', 'Aluno gasta tempo e dinheiro almoçando fora.'], notas: 'Use um número que você mesmo coletou.' },
    { numero: 3, titulo: 'A solução', bullets: ['Marmita saudável pelo preço do RU.'], notas: '' },
  ],
};
const pitch = { id: 'pitch-1', project_id: PID, formato: 'SEQUOIA', conteudo: pitchContent };
const pesquisa = { id: 'mr1', created_at: now, dados: {
  tam: { valor: 'R$ 4,2 bilhões por ano', fonte: 'Associação Brasileira de Bares e Restaurantes' },
  sam: { valor: 'R$ 380 milhões por ano', metodologia: 'Alunos de campi sem restaurante universitário, em 12 estados.' },
  som: { valor: 'R$ 6 milhões por ano', premissa: 'Conquistar 2% do SAM em três anos.' },
  cagr: { valor: '6,5% ao ano', periodo: '2026 a 2030' },
  concorrentes: [
    { nome: 'Restaurante do campus', tipo: 'Direto', diferencial: 'Preço subsidiado.', tracao: 'Fila de 40 minutos no almoço.' },
    { nome: 'Apps de entrega', tipo: 'Indireto', diferencial: 'Conveniência.', tracao: 'Alta, mas com preço mais caro.' },
  ],
  tendencias: ['Mais alunos em cursos integrais.', 'Alimentação saudável em alta entre jovens.'],
  regulatorio: 'Exige alvará sanitário e boas práticas de manipulação.',
  oportunidade: 'Campi novos sem restaurante universitário.',
  fontes: [{ titulo: 'Relatório do setor de alimentação fora do lar', url: 'https://exemplo.com/relatorio' }],
} };
const investidores = [
  { nome: 'Canary', tipo: 'VC', estagios: ['Pré-Seed', 'Seed'], setoresFoco: ['agnóstico', 'Tecnologia'], ticketMin: 1000000, ticketMax: 10000000, regiaoFoco: ['Brasil'], criterios: ['Foco no time', 'Crescimento rápido'], portfolioDestaque: ['Buser', 'Trybe'], site: 'https://canary.vc', score: 70, matches: { estagio: false, setor: true, ticket: true, regiao: true } },
  { nome: 'Bossa Nova Investimentos', tipo: 'VC', estagios: ['Pré-Seed', 'Seed'], setoresFoco: ['Tecnologia', 'Saúde'], ticketMin: 500000, ticketMax: 5000000, regiaoFoco: ['Brasil'], criterios: ['Tração inicial'], portfolioDestaque: ['Zé Delivery'], site: 'https://bossanova.vc', score: 30, matches: { estagio: false, setor: false, ticket: true, regiao: true } },
  { nome: 'Sebrae Startups', tipo: 'Governo/Fomento', estagios: ['Ideação'], setoresFoco: ['agnóstico'], ticketMin: 0, ticketMax: 0, regiaoFoco: ['Brasil'], criterios: ['Projeto em fase inicial'], portfolioDestaque: ['—'], site: 'https://sebrae.com.br', score: 60, matches: { estagio: false, setor: true, ticket: true, regiao: true } },
];
const equipe = { owner: { nome: 'Jó Silva', email: 'jo@exemplo.com' }, members: [{ id: 'm1', email: 'ana@exemplo.com', papel: 'EDITOR', user: null }] };
const atividade = [{ id: 'l1', descricao: 'Convidou ana@exemplo.com como EDITOR', created_at: now, autor: { nome: 'Jó Silva' } }];
// Conversa do Mentor (ilustrativa). Texto puro; parágrafos separados por linha em branco.
const conversaMentor = [
  { papel: 'aluno', texto: 'Qual é o ponto mais fraco do meu projeto agora?', em: '2026-11-05T13:00:00.000Z' },
  { papel: 'mentor', texto: 'Na Ideação, você escreveu que 3 mil alunos almoçam fora todo dia, e a meta é vender 300 marmitas por dia no primeiro campus. A meta supõe que 1 em cada 10 desses alunos troque o que faz hoje pela sua marmita.\n\nA oferta é "almoço saudável pelo preço do RU", mas o campus não tem RU. O **Mom Test** (Fitzpatrick) sugere perguntar o que a pessoa fez da última vez, e não se ela compraria.\n\nQuanto os alunos que você conhece gastaram no almoço ontem?', em: '2026-11-05T13:00:00.000Z' },
  { papel: 'aluno', texto: 'Ainda não conversei com nenhum aluno. Acho que pagariam uns R$ 18.', em: '2026-11-05T13:04:00.000Z' },
  { papel: 'mentor', texto: 'Então os R$ 18 são uma hipótese, não um dado. Quase todo projeto começa assim.\n\nO risco é que o faturamento de R$ 18.000 por mês, nos Indicadores-chave, depende dela. Se o preço aceito for menor, a margem de 30% ainda se sustenta?\n\nQuantos alunos você consegue entrevistar até sexta, e onde vai encontrá-los na hora do almoço?', em: '2026-11-05T13:04:00.000Z' },
];
const respostaMentor = 'Bom começo: entrevistar antes de ajustar o preço.\n\nNo Plano financeiro, o custo por marmita ainda não aparece. Sem ele, não dá para saber o menor preço que fecha a conta.\n\nQual é o custo de uma marmita, somando ingredientes, embalagem e entrega?';

const trail = { modulo: 'Ideação', progresso: 0, steps: [{ title: 'Comece pelo cliente', content: 'Antes de falar do produto, descreva quem sente a dor e quando ela aparece.' }] };

// ── API simulada ──────────────────────────────────────────────────────────────
async function mockApi(page, flags = {}) {
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!url.pathname.startsWith('/api/')) return req.continue();
    // O .env.local pode apontar VITE_API_URL para .../api, o que duplica o prefixo: aceita os dois.
    const p = url.pathname.replace(/^(\/api)+/, '');
    const json = (body, status = 200) =>
      req.respond({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (p === '/auth/login') return json({ error: { message: 'E-mail ou senha incorretos.' } }, 401);
    if (p === '/auth/oauth/exchange') return; // nunca responde: a tela fica em "Entrando…"
    if (p === '/projects') return json(flags.noProjects ? [] : flags.search ? [] : [project, project2]);
    if (p === `/projects/${PID}`) return json(project);
    if (p === '/projects/proj-vazio') return json(emptyProject);
    if (p === '/projects/proj-horta') return json(project2);
    if (p.endsWith('/diagnostics')) {
      if (flags.diagFail) return json({ error: { message: 'Erro interno do servidor' } }, 500);
      return json({ alertas: ['A projeção de faturamento não explica de onde vêm as vendas.'], pontosFortes: ['A oferta de valor é clara e específica.'], recomendacoes: ['Entreviste 10 alunos e registre o que eles pagariam.'] });
    }
    if (p.endsWith('/market-research')) return req.method() === 'POST' ? json(pesquisa) : json(flags.noResearch ? [] : [pesquisa]);
    if (p.endsWith('/team')) return json(equipe);
    if (p.endsWith('/activity')) return json(atividade);
    if (p.endsWith('/investor-matching')) return json(investidores);
    if (p === '/settings') return flags.settingsOk ? json({ nome: 'Jó Silva', telefone: '(11) 99999-0000', cargo: 'Fundador' }) : json({ message: 'Erro ao buscar configurações' }, 500);
    if (p.endsWith('/metodo/sumario')) return json({ sumario: 'Rascunho simulado do sumário executivo. [a completar: tamanho do mercado]' });
    if (p.endsWith('/metodo/riscos')) return json({ riscos: [{ risco: 'Mudança regulatória não prevista', motivo: 'Simulado.' }] });
    if (p.endsWith('/metodo/sintese')) return json({ sintese: 'Síntese simulada.', incoerencias: [], lacunas: [] });
    if (p.endsWith('/metodo/fofa/estrategias')) return json({ estrategias: ['Estratégia simulada.'] });
    if (p.endsWith('/pmf/evaluate')) return json({ veredito: 'Ainda sem ajuste claro ao mercado', confianca: 62, leitura: 'A retenção e o NPS são promissores, mas a amostra é pequena.', acoes: ['O produto agrada a uma parte do público.'], proximosPassos: ['Coletar pelo menos 40 respostas.'] });
    if (p === '/pitch/formats') return json(formats);
    if (p === '/pitch/pitch-1') return json(pitch);
    if (p.endsWith('/pitch')) return json(req.method() === 'POST' ? pitch : flags.hasPitch ? [pitch] : []);
    if (p.endsWith('/mentor')) {
      if (req.method() === 'DELETE') return json({ ok: true });
      if (req.method() === 'GET') return json({ mensagens: flags.mentorVazio ? [] : conversaMentor, limiteDiario: 30 });
      if (flags.mentorDemora) return; // nunca responde: a tela fica em "Pensando…"
      if (flags.mentorFalha === 503) return json({ error: { code: 'AI_UNAVAILABLE', message: 'A IA está ocupada no momento. Seus dados estão salvos; tente de novo em 1 minuto.' } }, 503);
      if (flags.mentorLimite) return json({ error: { code: 'MENTOR_LIMITE_DIARIO', message: 'Você usou as 30 mensagens do Mentor de hoje. O limite volta amanhã; seu projeto e a conversa continuam salvos.' } }, 429);
      return sleep(400).then(() => json({ resposta: respostaMentor, restantesHoje: 4 }));
    }
    if (p.endsWith('/comments')) return json([]);
    if (p.startsWith('/trails/')) return json(trail);
    if (p.endsWith('/sintese')) return json({ sintese: 'Texto fixo de demonstração sobre o modelo de negócio.' });
    if (p.endsWith('/tows')) return json({ estrategias: { fo: 'FO de exemplo.', fa: 'FA de exemplo.', do: 'DO de exemplo.', da: 'DA de exemplo.' } });
    if (req.method() === 'PUT') return flags.putFail ? req.abort('failed') : json({ ok: true });
    return json({});
  });
}

// ── Ponte para a API real ─────────────────────────────────────────────────────
async function realApi(page) {
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const url = new URL(req.url());
    if (!url.pathname.startsWith('/api/')) return req.continue();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors });
    const p = url.pathname.replace(/^(\/api)+/, '/api');
    const h = req.headers();
    const headers = {};
    if (h.authorization) headers.authorization = h.authorization;
    const body = req.postData();
    if (body) headers['content-type'] = 'application/json';
    try {
      const r = await fetch(REAL_API + p + url.search, { method: req.method(), headers, body });
      const text = await r.text();
      req.respond({ status: r.status, contentType: r.headers.get('content-type') || 'application/json', headers: cors, body: text });
    } catch (e) {
      req.respond({ status: 599, headers: cors, body: JSON.stringify({ error: { message: String(e) } }) });
    }
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = [{ w: 375, h: 812, mobile: true }, { w: 1440, h: 900, mobile: false }];
const authState = {
  state: { user: { id: 'u1', email: 'jo@exemplo.com', nome: 'Jó Silva', perfil: 'ESTUDANTE' }, accessToken: 'x', refreshToken: 'y' },
  version: 0,
};

/** Cada captura: id, rota, auth (sessão pré-carregada), flags da API simulada e uma ação opcional antes do print. */
const SHOTS = [
  // — entrada —
  { id: 'login', path: '/login', auth: false },
  { id: 'login-erro', path: '/login', auth: false, act: async (p) => { await p.type('input[type=email]', 'jo@exemplo.com'); await p.type('input[type=password]', 'senha-errada'); await p.click('button[type=submit]'); await p.waitForSelector('.notice'); } },
  { id: 'login-validacao', path: '/login', auth: false, act: async (p) => { await p.click('button[type=submit]'); await p.waitForSelector('.ff__error'); } },
  { id: 'cadastro-1', path: '/register', auth: false },
  { id: 'cadastro-2', path: '/register', auth: false, act: async (p) => { const i = await p.$$('input'); await i[0].type('Jó Silva'); await i[1].type('jo@exemplo.com'); await i[2].type('senha123'); await p.click('button[type=submit]'); await p.waitForSelector('.choices'); } },
  { id: 'entrando', path: '/auth/callback?code=abc', auth: false },
  // — projetos —
  { id: 'dashboard', path: '/app' },
  { id: 'dashboard-vazio', path: '/app', flags: { noProjects: true } },
  { id: 'projetos', path: '/app/projetos' },
  { id: 'projetos-sem-resultado', path: '/app/projetos', act: async (p) => { await p.type('input[type=search]', 'zzz'); await sleep(1200); } , flags: { search: true } },
  { id: 'novo-projeto', path: '/app/projetos/novo' },
  { id: 'novo-projeto-erros', path: '/app/projetos/novo', act: async (p) => { await p.click('button[type=submit]'); await p.waitForSelector('.ff__error'); } },
  // — quadro e módulos —
  { id: 'projeto', path: `/app/projeto/${PID}` },
  { id: 'modulo-ideacao', path: `/app/projeto/${PID}/canvas/ideacao` },
  { id: 'modulo-erro-salvar', path: `/app/projeto/${PID}/canvas/ideario`, flags: { putFail: true }, act: async (p) => { await p.type('textarea', ' Mais um texto.'); await p.waitForSelector('.save-state--error', { timeout: 8000 }); } },
  { id: 'modulo-ideario', path: `/app/projeto/${PID}/canvas/ideario` },
  { id: 'modulo-swot', path: `/app/projeto/${PID}/canvas/swot`, act: async (p) => { const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.trim() === 'Cruzar a matriz') { await x.click(); break; } } await p.waitForSelector('.demo-box'); } },
  { id: 'modulo-inovacao', path: `/app/projeto/${PID}/canvas/inovacao` },
  { id: 'modulo-gerenciais', path: `/app/projeto/${PID}/canvas/gerenciais` },
  { id: 'modulo-kpi', path: `/app/projeto/${PID}/canvas/kpi` },
  { id: 'modulo-canvas', path: `/app/projeto/${PID}/canvas/canvas`, act: async (p) => { const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.includes('Gerar síntese')) { await x.click(); break; } } await p.waitForSelector('.demo-box'); } },
  // — diagnóstico e pitch —
  { id: 'diagnostico-vazio', path: '/app/projeto/proj-vazio/diagnostico' },
  { id: 'diagnostico-inicial', path: `/app/projeto/${PID}/diagnostico` },
  { id: 'diagnostico-resultado', path: `/app/projeto/${PID}/diagnostico`, act: async (p) => { await p.click('.btn--primary'); await p.waitForSelector('.ai-card'); } },
  { id: 'diagnostico-erro', path: `/app/projeto/${PID}/diagnostico`, flags: { diagFail: true }, act: async (p) => { await p.click('.btn--primary'); await p.waitForSelector('.notice'); } },
  { id: 'pitch-inicial', path: `/app/projeto/${PID}/pitch` },
  { id: 'pitch-gerado', path: `/app/projeto/${PID}/pitch`, flags: { hasPitch: true } },
  { id: 'apresentacao', path: `/app/projeto/${PID}/pitch/pitch-1/apresentar`, act: async (p) => { await p.keyboard.press('n'); await sleep(200); } },
  // — plano de negócios —
  { id: 'pn-sumario', path: `/app/projeto/${PID}/pn/pn_sumario` },
  { id: 'pn-sumario-exemplo', path: `/app/projeto/${PID}/pn/pn_sumario`, act: async (p) => { const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.includes('Inserir texto de exemplo')) { await x.click(); break; } } await p.waitForSelector('.dialog'); } },
  { id: 'pn-empresa', path: `/app/projeto/${PID}/pn/pn_empresa` },
  { id: 'pn-produtos', path: `/app/projeto/${PID}/pn/pn_produtos` },
  { id: 'pn-mercado', path: `/app/projeto/${PID}/pn/pn_mercado` },
  { id: 'pn-marketing', path: `/app/projeto/${PID}/pn/pn_marketing` },
  { id: 'pn-operacional', path: `/app/projeto/${PID}/pn/pn_operacional` },
  { id: 'pn-pessoas', path: `/app/projeto/${PID}/pn/pn_pessoas` },
  { id: 'pn-tecnologia', path: `/app/projeto/${PID}/pn/pn_tecnologia` },
  { id: 'pn-socioamb', path: `/app/projeto/${PID}/pn/pn_socioamb` },
  { id: 'pn-financeiro', path: `/app/projeto/${PID}/pn/pn_financeiro` },
  { id: 'pn-financeiro-vazio', path: '/app/projeto/proj-vazio/pn/pn_financeiro' },
  { id: 'pn-risco', path: `/app/projeto/${PID}/pn/pn_risco` },
  // — validação, mercado, equipe, investidores, exportar —
  { id: 'pmf', path: `/app/projeto/${PID}/validacao` },
  { id: 'pmf-avaliacao', path: `/app/projeto/${PID}/validacao`, act: async (p) => { const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.includes('Gerar avaliação')) { await x.click(); break; } } await p.waitForSelector('.ai-card .ai-caption'); } },
  { id: 'mercado-inicial', path: `/app/projeto/${PID}/mercado`, flags: { noResearch: true } },
  { id: 'mercado-resultado', path: `/app/projeto/${PID}/mercado` },
  { id: 'equipe', path: `/app/projeto/${PID}/equipe` },
  { id: 'investidores', path: `/app/projeto/${PID}/investidores`, act: async (p) => { await p.click('.investor__head'); } },
  { id: 'exportar', path: `/app/projeto/${PID}/exportar` },
  // — ajustes —
  { id: 'ajustes-perfil-erro', path: '/app/configuracoes/perfil' },
  { id: 'ajustes-perfil', path: '/app/configuracoes/perfil', flags: { settingsOk: true } },
  { id: 'ajustes-empresa', path: '/app/configuracoes/empresa' },
  { id: 'ajustes-social', path: '/app/configuracoes/social' },
  { id: 'ajustes-seguranca', path: '/app/configuracoes/seguranca' },
  { id: 'ajustes-notificacoes', path: '/app/configuracoes/notificacoes' },
  { id: 'ajustes-plano', path: '/app/configuracoes/plano' },
  { id: 'ajustes-privacidade', path: '/app/configuracoes/privacidade' },
  { id: 'ajustes-avancado', path: '/app/configuracoes/avancado' },
  { id: '404', path: '/app/nao-existe' },
  // — Mentor (use --out docs/design/screenshots/mentor --only mentor) —
  { id: 'mentor-vazio', path: `/app/projeto/${PID}/mentor`, flags: { mentorVazio: true }, viewport: true },
  { id: 'mentor-conversa', path: `/app/projeto/${PID}/mentor`, viewport: true },
  { id: 'mentor-pensando', path: `/app/projeto/${PID}/mentor`, viewport: true, flags: { mentorDemora: true }, act: async (p) => { await p.type('textarea', 'Como eu descubro o preço que os alunos aceitam pagar?'); await p.keyboard.down('Control'); await p.keyboard.press('Enter'); await p.keyboard.up('Control'); await p.waitForSelector('.msg--pensando'); } },
  { id: 'mentor-resposta', path: `/app/projeto/${PID}/mentor`, viewport: true, act: async (p) => { await p.type('textarea', 'Vou entrevistar 10 alunos na fila do ônibus até sexta.'); await p.click('button[type=submit]'); await p.waitForSelector('.mentor__dia--aviso'); } },
  { id: 'mentor-erro-503', path: `/app/projeto/${PID}/mentor`, viewport: true, flags: { mentorFalha: 503 }, act: async (p) => { await p.type('textarea', 'Como eu descubro o preço que os alunos aceitam pagar?'); await p.click('button[type=submit]'); await p.waitForSelector('.notice--error'); } },
  { id: 'mentor-limite-diario', path: `/app/projeto/${PID}/mentor`, viewport: true, flags: { mentorLimite: true }, act: async (p) => { await p.type('textarea', 'Como eu descubro o preço que os alunos aceitam pagar?'); await p.click('button[type=submit]'); await p.waitForSelector('.notice--warn'); } },
  { id: 'mentor-apagar', path: `/app/projeto/${PID}/mentor`, viewport: true, act: async (p) => { await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300); const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.includes('Apagar conversa')) { await x.click(); break; } } await p.waitForSelector('.dialog'); } },
  { id: 'mentor-sobre-modulo', path: `/app/projeto/${PID}/mentor?modulo=ideacao`, flags: { mentorVazio: true }, viewport: true },
  { id: 'mentor-botao-no-modulo', path: `/app/projeto/${PID}/canvas/ideacao` },
];

// Capturas contra a API real (a conta de teste vem de --creds).
const REAL_SHOTS = (pid, pitchId) => [
  { id: 'real-dashboard', path: '/app' },
  { id: 'real-projeto', path: `/app/projeto/${pid}` },
  { id: 'real-modulo-ideacao', path: `/app/projeto/${pid}/canvas/ideacao` },
  { id: 'real-diagnostico', path: `/app/projeto/${pid}/diagnostico`, act: async (p) => { await p.click('.btn--primary'); await p.waitForSelector('.ai-card, .notice', { timeout: 90000 }); } },
  ...(pitchId ? [
    { id: 'real-pitch', path: `/app/projeto/${pid}/pitch` },
    { id: 'real-apresentacao', path: `/app/projeto/${pid}/pitch/${pitchId}/apresentar` },
  ] : []),
  // F3
  { id: 'real-pn-financeiro', path: `/app/projeto/${pid}/pn/pn_financeiro` },
  { id: 'real-pn-risco', path: `/app/projeto/${pid}/pn/pn_risco` },
  { id: 'real-pn-empresa', path: `/app/projeto/${pid}/pn/pn_empresa` },
  { id: 'real-pmf', path: `/app/projeto/${pid}/validacao` },
  { id: 'real-pmf-avaliacao', path: `/app/projeto/${pid}/validacao`, act: async (p) => { const t0 = Date.now(); const b = await p.$$('button'); for (const x of b) { const t = await x.evaluate((e) => e.textContent); if (t.includes('Gerar avaliação')) { await x.click(); break; } } await p.waitForSelector('.ai-card .ai-caption, .notice--error', { timeout: 120000 }); console.log(`   (avaliação de PMF levou ${((Date.now() - t0) / 1000).toFixed(1)} s)`); } },
  { id: 'real-mercado', path: `/app/projeto/${pid}/mercado`, act: async (p) => { const t0 = Date.now(); await p.type('input:not([type=search])', 'Alunos de campi sem restaurante universitário no Brasil'); await p.click('button[type=submit]'); await p.waitForSelector('.ai-card, .notice--error', { timeout: 180000 }); console.log(`   (pesquisa de mercado levou ${((Date.now() - t0) / 1000).toFixed(1)} s)`); } },
  { id: 'real-equipe', path: `/app/projeto/${pid}/equipe` },
  { id: 'real-investidores', path: `/app/projeto/${pid}/investidores`, act: async (p) => { await p.click('.investor__head'); } },
  { id: 'real-exportar', path: `/app/projeto/${pid}/exportar` },
  { id: 'real-ajustes-perfil', path: '/app/configuracoes/perfil', act: async (p) => { await p.waitForSelector('.notice--error, form', { timeout: 15000 }); } },
];

async function newPage(browser, size, { auth = true, flags = {}, realLogin = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: size.w, height: size.h, deviceScaleFactor: 1, isMobile: size.mobile, hasTouch: size.mobile });
  page.on('pageerror', (e) => console.log('   ! pageerror:', e.message));
  if (MODE === 'real') await realApi(page);
  else await mockApi(page, flags);
  if (auth && MODE === 'mock') {
    await page.evaluateOnNewDocument((s) => localStorage.setItem('gcanvas-auth', JSON.stringify(s)), authState);
  }
  return page;
}

async function realLogin(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
  await page.type('input[type=email]', CREDS.email);
  await page.type('input[type=password]', CREDS.senha);
  await Promise.all([page.waitForFunction(() => location.pathname.startsWith('/app'), { timeout: 20000 }), page.click('button[type=submit]')]);
}

const browser = await puppeteer.launch({ headless: true });
const failures = [];
try {
  const list = MODE === 'real' ? REAL_SHOTS(CREDS.pid, CREDS.pitchId) : SHOTS;
  for (const shot of list) {
    if (ONLY && !ONLY.some((o) => shot.id.includes(o))) continue;
    for (const size of SIZES) {
      const page = await newPage(browser, size, { auth: shot.auth !== false, flags: shot.flags });
      try {
        if (MODE === 'real') await realLogin(page);
        await page.goto(BASE + shot.path, { waitUntil: 'networkidle0', timeout: 60000 }).catch(() => {});
        await page.evaluate(() => document.fonts.ready);
        await sleep(600);
        if (shot.act) await shot.act(page);
        // viewport: tela com campo fixo embaixo (Mentor). A captura de página inteira deixaria o campo
        // preso no meio da imagem; vale o que o aluno vê, na posição em que a tela deixou a rolagem.
        if (!shot.viewport) await page.evaluate(() => window.scrollTo(0, 0));
        await sleep(500);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (over > 0) { failures.push(`${shot.id}-${size.w}: estouro horizontal de ${over}px`); console.log(`   ! estouro horizontal de ${over}px`); }
        if (AXE) {
          await page.evaluate(AXE);
          const r = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
          console.log(`axe ${shot.id}-${size.w}: ${r.violations.length} violação(ões)`);
          for (const v of r.violations) console.log(`   - [${v.impact}] ${v.id} (${v.nodes.length}): ${v.help} → ${v.nodes[0].target.join(" ")} :: ${v.nodes[0].html.slice(0, 240)} :: ${(v.nodes[0].any[0] && v.nodes[0].any[0].relatedNodes || []).map((q) => q.html.slice(0, 120)).join(" | ")}`);
          continue;
        }
        const file = path.join(OUT, `${shot.id}-${size.w}.png`);
        await page.screenshot({ path: file, fullPage: shot.id !== 'apresentacao' && !shot.viewport });
        console.log('✓', path.relative(process.cwd(), file));
      } catch (e) {
        failures.push(`${shot.id}-${size.w}: ${e.message}`);
        console.log('✗', shot.id, size.w, e.message);
      }
      await page.close();
    }
  }

  // Gavetas no celular (navegação e Aprofundar).
  if (MODE === 'mock' && (!ONLY || ONLY.includes('gaveta'))) {
    const page = await newPage(browser, SIZES[0]);
    await page.goto(`${BASE}/app/projeto/${PID}/canvas/ideacao`, { waitUntil: 'networkidle0' });
    await page.click('button[aria-label="Abrir navegação"]');
    await sleep(600);
    await page.screenshot({ path: path.join(OUT, 'gaveta-navegacao-375.png') });
    await page.keyboard.press('Escape');
    await page.focus('textarea');
    await page.click('.module__ai-open');
    await sleep(600);
    await page.screenshot({ path: path.join(OUT, 'gaveta-aprofundar-375.png') });
    console.log('✓ gavetas');
    await page.close();
  }

  // Lateral: ocupa a altura toda e rola em navegador de verdade (viewport, não página inteira).
  if (MODE === 'mock' && (!ONLY || ONLY.includes('lateral'))) {
    for (const h of [900, 560]) {
      const page = await newPage(browser, { w: 1440, h, mobile: false });
      await page.goto(`${BASE}/app/projeto/${PID}/canvas/ideacao`, { waitUntil: 'networkidle0' });
      await sleep(500);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await sleep(300);
      const m = await page.evaluate(() => {
        const nav = document.querySelector('.shell__nav').getBoundingClientRect();
        const el = document.querySelector('.shell__nav');
        return { pageScroll: Math.round(window.scrollY), pageHeight: document.documentElement.scrollHeight, viewport: window.innerHeight, navTop: Math.round(nav.top), navHeight: Math.round(nav.height), navScrolls: el.scrollHeight > el.clientHeight, navContent: el.scrollHeight };
      });
      console.log(`lateral h=${h}:`, JSON.stringify(m));
      if (m.navTop !== 0 || m.navHeight !== m.viewport) failures.push(`lateral h=${h} não ocupa a altura toda`);
      await page.screenshot({ path: path.join(OUT, `lateral-${h}-1440.png`) }); // viewport, após rolar até o fim
      // Se a lateral rola por dentro, confere que o último item (Ajustes) é alcançável.
      const reach = await page.evaluate(() => { const el = document.querySelector('.shell__nav'); el.scrollTop = el.scrollHeight; const last = [...el.querySelectorAll('a')].pop().getBoundingClientRect(); return { lastBottom: Math.round(last.bottom), viewport: window.innerHeight }; });
      console.log(`  último link após rolar a lateral: bottom=${reach.lastBottom} (viewport ${reach.viewport})`);
      if (reach.lastBottom > reach.viewport) failures.push(`lateral h=${h}: último link fora da tela`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.log('\nFALHAS:\n' + failures.join('\n'));
  process.exitCode = 1;
}
