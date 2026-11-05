#!/usr/bin/env node
/**
 * Captura telas do painel autenticado em 375, 768 e 1440 px.
 *
 * Uso (com o Vite rodando, ex.: `npx vite --port 5199` em apps/web):
 *   node scripts/capturar-painel.mjs [--url http://localhost:5199] [--out docs/design/screenshots/painel] [--only shell,projeto,modulo]
 *
 * A API é SIMULADA no navegador (interceptação de /api/*) com dados de exemplo só para as capturas:
 * nada é enviado ao backend e nenhum dado real é usado.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith('--') ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []),
);
const BASE = args.url || 'http://localhost:5199';
const OUT = path.resolve(args.out || 'docs/design/screenshots/painel');
const ONLY = args.only ? args.only.split(',') : null;
mkdirSync(OUT, { recursive: true });

const PID = 'proj-marmitas';
const now = new Date().toISOString();

// ── Dados de exemplo (ilustrativos) ───────────────────────────────────────────
const modules = [
  { modulo: 'ideacao', pct_completo: 100, campos: {
    cenarios: 'Campus novo na zona leste, sem restaurante universitário; 3 mil alunos almoçam fora todo dia.',
    ofertaValor: 'Almoço saudável pelo preço do RU, sem fila e sem sair do campus.',
  } },
  { modulo: 'ideario', pct_completo: 50, campos: { missao: 'Alimentar quem estuda longe de casa.', visao: '' } },
  { modulo: 'swot', pct_completo: 25, campos: { forcas: 'Parceria com o curso de Nutrição.' } },
  { modulo: 'pn_sumario', pct_completo: 20, campos: { resumo: 'Marmitas saudáveis para campi sem restaurante.' } },
];
const project = {
  id: PID, nome: 'Marmitas RU', setor: 'Serviços', estagio: 'Ideação',
  descricao: 'Marmita saudável a preço de RU.', updated_at: now, modules, members: [],
};
const emptyProject = { ...project, id: 'proj-vazio', nome: 'Horta Vertical', modules: [] };

const trail = {
  modulo: 'Ideação', progresso: 0,
  steps: [
    { title: 'Comece pelo cliente', content: 'Antes de falar do produto, descreva quem sente a dor e quando ela aparece.' },
    { title: 'Prove com observação', content: 'Cite o que você viu ou leu. Dado concreto vale mais que intuição.' },
  ],
};

function mockApi(page, { empty = false } = {}) {
  return page.setRequestInterception(true).then(() => {
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (!url.pathname.startsWith('/api/')) return req.continue();
      // O .env.local pode apontar VITE_API_URL para .../api, o que duplica o prefixo: aceita os dois.
      const p = url.pathname.replace(/^(\/api)+/, '');
      const json = (body, status = 200) =>
        req.respond({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (p === '/projects') return json(empty ? [] : [project, emptyProject]);
      if (p === `/projects/${PID}`) return json(project);
      if (p === '/projects/proj-vazio') return json(emptyProject);
      if (p.endsWith('/pitch')) return json([]);
      if (p.endsWith('/comments')) return json([]);
      if (p.startsWith('/trails/')) return json(trail);
      if (req.method() === 'PUT') return json({ ok: true });
      return json({});
    });
  });
}

const SIZES = [
  { w: 375, h: 812, mobile: true },
  { w: 768, h: 1024, mobile: false },
  { w: 1440, h: 900, mobile: false },
];

const SHOTS = [
  { id: 'projeto', path: `/app/projeto/${PID}`, full: true },
  { id: 'modulo-ideacao', path: `/app/projeto/${PID}/canvas/ideacao`, full: true },
  { id: 'projeto-vazio', path: '/app/projeto/proj-vazio', full: true },
  { id: 'projetos', path: '/app/projetos', full: true },
  { id: 'dashboard-vazio', path: '/app', full: true, empty: true },
];

const browser = await puppeteer.launch({ headless: true });
try {
  for (const shot of SHOTS) {
    if (ONLY && !ONLY.some((o) => shot.id.includes(o))) continue;
    for (const size of SIZES) {
      const page = await browser.newPage();
      await page.setViewport({ width: size.w, height: size.h, deviceScaleFactor: 1, isMobile: size.mobile, hasTouch: size.mobile });
      await mockApi(page, { empty: shot.empty });
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem(
          'gcanvas-auth',
          JSON.stringify({ state: { user: { id: 'u1', email: 'jo@exemplo.com', nome: 'Jó Silva', perfil: 'ESTUDANTE' }, accessToken: 'x', refreshToken: 'y' }, version: 0 }),
        );
      });
      await page.goto(BASE + shot.path, { waitUntil: 'networkidle0' });
      await page.evaluate(() => document.fonts.ready);
      await new Promise((r) => setTimeout(r, 500));
      const file = path.join(OUT, `${shot.id}-${size.w}.png`);
      await page.screenshot({ path: file, fullPage: !!shot.full });
      console.log('✓', path.relative(process.cwd(), file));
      await page.close();
    }
  }

  // Estados do shell no celular: gaveta de navegação aberta e gaveta Aprofundar com campo em foco.
  if (!ONLY || ONLY.includes('gaveta')) {
    const page = await browser.newPage();
    await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
    await mockApi(page);
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('gcanvas-auth', JSON.stringify({ state: { user: { id: 'u1', email: 'jo@exemplo.com', nome: 'Jó Silva', perfil: 'ESTUDANTE' }, accessToken: 'x', refreshToken: 'y' }, version: 0 }));
    });
    await page.goto(`${BASE}/app/projeto/${PID}/canvas/ideacao`, { waitUntil: 'networkidle0' });
    await page.click('button[aria-label="Abrir navegação"]');
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(OUT, 'gaveta-navegacao-375.png') });
    console.log('✓ gaveta-navegacao-375.png');
    await page.keyboard.press('Escape');
    await page.focus('textarea');
    await page.click('.module__ai-open');
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(OUT, 'gaveta-aprofundar-375.png') });
    console.log('✓ gaveta-aprofundar-375.png');
    await page.close();
  }
} finally {
  await browser.close();
}
