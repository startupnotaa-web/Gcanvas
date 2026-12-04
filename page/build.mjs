import { cp, mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { serveEditableCopy } from './conteudo-preview.mjs';

const source = new URL('./', import.meta.url);
const output = new URL('../apps/web/dist/', source);
const canonical = 'https://gcanvas.app';
const appEntry = new URL('index.html', output);

async function render(path) {
  let body;
  const response = { statusCode: 200, setHeader() {}, end(value) { body = value; } };
  await serveEditableCopy({ url: '/' + path, method: 'GET' }, response, () => {});
  if (response.statusCode !== 200) throw new Error(body);
  return (body ?? await readFile(new URL(path, source), 'utf8'))
    .replace(/http:\/\/localhost:5173(?=\/(?:login|register|privacidade|termos)\b)/g, '');
}

function prepareDocument(html) {
  const headEnd = html.indexOf('</head>');
  const head = html.slice(0, headEnd)
    .replace('lang="en"', 'lang="pt-BR"')
    .replace(/<script>if \(location\.protocol === "file:"\)[^<]*<\/script>/, '')
    .replaceAll('https://genai.example.com', canonical)
    .replaceAll('content="Home"', 'content="GCanvas"')
    .replace('content="en_US"', 'content="pt_BR"')
    .replace('href="/site.webmanifest"', 'href="/manifest.json"')
    .replace(/<meta name="(?:creator|twitter:creator|keywords)"\s+content="[^"]*"\s*\/>/g, '');
  return head + html.slice(headEnd).replace(
    /(<script\s+type="application\/ld\+json">)(\[[\s\S]*?\])(<\/script>)/,
    (_, open, json, close) => {
      const faq = JSON.parse(json).find((entry) => entry['@type'] === 'FAQPage');
      return open + JSON.stringify(faq).replaceAll('<', '\\u003c') + close;
    },
  );
}

const html = prepareDocument(await render('index.html'));
const appHtml = await readFile(appEntry, 'utf8');
if (!appHtml.includes('<div id="root">')) {
  throw new Error('Gere o painel com o Vite antes de montar a home de produção.');
}
for (const path of ['_next', 'img', 'integrations', 'logos', 'lotransp1.png', 'gcanvas-copy.css', 'auth-transition.js']) {
  await cp(new URL(path, source), new URL(path, output), { recursive: true, force: path !== 'img' });
}
await mkdir(new URL('logo/', output), { recursive: true });
await cp(new URL('../logo/logcan2.png', source), new URL('logo/logcan2.png', output));
await cp(new URL('../logo/lobran.png', source), new URL('logo/lobran.png', output));

const chunks = '_next/static/immutable/chunks/';
for (const file of await readdir(new URL(chunks, source))) {
  if (file.endsWith('.js')) {
    await writeFile(new URL(chunks + file, output), await render(chunks + file));
  }
}

await rename(appEntry, new URL('app-shell.html', output));
await writeFile(appEntry, html);
