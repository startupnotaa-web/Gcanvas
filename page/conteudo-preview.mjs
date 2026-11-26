import { readFile } from 'node:fs/promises';

const directory = new URL('./', import.meta.url);
const baseline = {
  titulo: 'Da ideia ao pitch.',
  descricao: 'Modele sua startup passo a passo, teste suas suposições com clientes de verdade e chegue ao pitch com evidências.',
  botaoPrincipal: 'Começar grátis',
  tituloDemonstracao: 'Todo canvas é cheio de palpites. Teste os seus.',
  etapasDemonstracao: ['Organize sua ideia', 'Valide suas hipóteses', 'Converse com o Mentor IA', 'Prepare o pitch'],
  tituloJornada: 'Cinco etapas, do rascunho à apresentação.',
  tituloIncubacao: 'Acompanhe a turma inteira sem planilhas paralelas.',
  tituloPerguntas: 'Perguntas frequentes',
  tituloFinal: 'Sua próxima ideia merece mais do que um palpite.',
};

const files = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/_next/static/immutable/chunks/0xym8bmim7po4.js', '_next/static/immutable/chunks/0xym8bmim7po4.js'],
]);

const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const escapeJson = (text) => JSON.stringify(text).slice(1, -1).replaceAll('<', '\\u003c');
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function substitutions(content) {
  const before = [...Object.values(baseline).flat()];
  const after = Object.keys(baseline).flatMap((key) => {
    const value = content[key];
    if (Array.isArray(baseline[key])) {
      if (!Array.isArray(value) || value.length !== baseline[key].length) {
        throw new Error(`${key} precisa ter ${baseline[key].length} textos.`);
      }
      return value;
    }
    return [value];
  });

  if (after.some((value) => typeof value !== 'string' || !value.trim())) {
    throw new Error('Cada campo de conteudo.json precisa ter um texto preenchido.');
  }

  return new Map(before.flatMap((value, index) => value === after[index] ? [] : [[value, after[index]]]));
}

function renderDocument(source, changes) {
  // O HTML exportado quebra frases em várias linhas. O React recebe as mesmas
  // frases em uma linha só, então normalizamos espaços apenas na busca do HTML.
  const htmlValues = new Map([...changes.values].map(([before, after]) => [
    before.replace(/\s+/g, ' '), after,
  ]));
  const htmlPattern = new RegExp([...htmlValues.keys()].map((value) =>
    value.split(' ').map(escapeRegex).join('\\s+'),
  ).join('|'), 'g');
  const parts = source.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi);
  let previousFlight = null;
  for (const [index, part] of parts.entries()) {
    if (index % 2 === 0) {
      parts[index] = part.replace(htmlPattern, (value) => escapeHtml(htmlValues.get(value.replace(/\s+/g, ' '))));
      continue;
    }

    const packet = part.match(/^(<script>self\.__next_f\.push\(\[1,\s*)("(?:[^"\\]|\\.)*")(\]\)<\/script>)$/);
    if (!packet) continue;
    const payload = JSON.parse(packet[2]);
    let translated = payload.replace(changes.pattern, (value) => escapeJson(changes.values.get(value)));
    if (previousFlight) {
      const length = Buffer.byteLength(translated).toString(16);
      parts[previousFlight.index] = parts[previousFlight.index].replace(
        previousFlight.marker, `${previousFlight.prefix}${length},`,
      );
    }
    const marker = translated.match(/([a-f\d]+:T)[a-f\d]+,$/i);
    previousFlight = marker ? { index, marker: marker[0], prefix: marker[1] } : null;
    parts[index] = packet[1] + JSON.stringify(translated).replaceAll('<', '\\u003c') + packet[3];
  }
  return parts.join('');
}

export function editableCopy() {
  return {
    name: 'gcanvas-editable-copy',
    configurePreviewServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url, 'http://localhost').pathname;
        // Leia a imagem original a cada pedido para que trocar o PNG funcione
        // ao atualizar a página, mesmo quando o nome do arquivo continua igual.
        if (pathname === '/logo/logcan2.png') {
          try {
            const logo = await readFile(new URL('../logo/logcan2.png', directory));
            response.setHeader('Content-Type', 'image/png');
            response.setHeader('Cache-Control', 'no-store');
            response.end(request.method === 'HEAD' ? undefined : logo);
          } catch (error) {
            response.statusCode = error.code === 'ENOENT' ? 404 : 500;
            response.end('Não foi possível abrir logo/logcan2.png.');
          }
          return;
        }
        const file = files.get(pathname);
        if (!file) return next();
        try {
          const [source, content] = await Promise.all([
            readFile(new URL(file, directory), 'utf8'),
            readFile(new URL('conteudo.json', directory), 'utf8'),
          ]);
          const copy = JSON.parse(content);
          const name = copy.nomeAtrasDoNotebook;
          if (typeof name !== 'string' || !name.trim()) {
            throw new Error('nomeAtrasDoNotebook precisa ter um texto preenchido.');
          }
          const values = substitutions(copy);
          const pattern = new RegExp([...values.keys()].map(escapeRegex).join('|'), 'g');
          const isHtml = file.endsWith('.html');
          const localized = !values.size ? source : isHtml
            ? renderDocument(source, { values, pattern })
            : source.replace(pattern, (value) => escapeJson(values.get(value)));
          // A versão inicial e o componente React precisam renderizar o mesmo nome.
          let body = isHtml
            ? localized.replace(/(--word-sink[^>]*>\s*)G-?Canvas(?=<\/div>)/g, (_, prefix) => prefix + escapeHtml(name))
            : localized.replace(/(--word-sink[^}]*\},children:)n\.f\.name/, (_, prefix) => prefix + JSON.stringify(name));

          if (!isHtml) {
            // Edite o texto do botão no index.html. O React usa o mesmo rótulo
            // quando assume o cabeçalho, para a edição não sumir após carregar.
            const html = await readFile(new URL('index.html', directory), 'utf8');
            const label = html.match(/<a\b[^>]*\bid="gcanvas-botao-cabecalho"[^>]*>([^<]*)<\/a>/)?.[1]
              .trim().replace(/\s+/g, ' ').replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, entity) => ({
                amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'",
              })[entity]);
            if (!label) throw new Error('Preencha o texto do botão do cabeçalho no index.html.');
            body = body.replace('"__GCANVAS_BOTAO_CABECALHO__"', () => JSON.stringify(label));
          }

          response.setHeader('Content-Type', isHtml ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8');
          response.setHeader('Cache-Control', 'no-store');
          response.setHeader('X-GCanvas-Preview', 'editable');
          response.end(request.method === 'HEAD' ? undefined : body);
        } catch (error) {
          response.statusCode = 500;
          response.setHeader('Content-Type', 'text/plain; charset=utf-8');
          response.end(`Confira page/conteudo.json. ${error.message}`);
        }
      });
    },
  };
}
