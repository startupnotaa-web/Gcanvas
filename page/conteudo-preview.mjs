import { readFile } from 'node:fs/promises';
import { transformWithEsbuild } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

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

  const values = new Map(before.flatMap((value, index) => value === after[index] ? [] : [[value, after[index]]]));

  // O HTML inicial e os botões React usam os mesmos textos de cardIdeacao.
  // Os marcadores no template só indicam onde entra cada campo do JSON.
  for (const field of ['pergunta', 'assunto', 'convencional', 'direto', 'formal', 'rotuloConvencional', 'rotuloDireto', 'rotuloFormal']) {
    const value = content.cardIdeacao?.[field];
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Preencha cardIdeacao.${field}.`);
    }
    values.set(`__GCANVAS_IDEACAO_${field.toUpperCase()}__`, value);
  }

  const evidencias = content.cardEvidencias;
  if (!evidencias || !Array.isArray(evidencias.documentos) || evidencias.documentos.length !== 3) {
    throw new Error('cardEvidencias precisa ter três documentos.');
  }
  const camposEvidencias = [['__GCANVAS_EVIDENCIAS_TITULO__', evidencias.titulo]];
  for (const [index, documento] of evidencias.documentos.entries()) {
    for (const campo of ['nome', 'detalhe', 'evidencia']) {
      camposEvidencias.push([`__GCANVAS_EVIDENCIAS_${index + 1}_${campo.toUpperCase()}__`, documento?.[campo]]);
    }
  }
  for (const [marker, value] of camposEvidencias) {
    if (typeof value !== 'string' || !value.trim()) throw new Error('Preencha todos os textos em cardEvidencias.');
    values.set(marker, value);
  }

  // O card foi editado no HTML antes de seu texto ser centralizado. Cada
  // versão do texto-base precisa apontar para o mesmo valor do JSON.
  const basesMentor = {
    pergunta: [
      'Como podemos estruturar o treinamento dos produtores?',
      'Como podemos testar essa hipótese?',
    ],
    resposta: [
      'Em quais visitas o problema aparece com mais frequência? O que os técnicos já fazem quando percebem sinais de praga?',
    ],
  };
  for (const [campo, textosBase] of Object.entries(basesMentor)) {
    const value = content.cardMentor?.[campo];
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Preencha cardMentor.${campo}.`);
    for (const before of textosBase) {
      if (before !== value) values.set(before, value);
    }
  }

  // Para legendas soltas, use o texto antigo como chave e o novo como valor.
  for (const [before, after] of Object.entries(content.outrosTextos ?? {})) {
    if (!before.trim() || typeof after !== 'string' || !after.trim()) {
      throw new Error('Use pares de texto preenchidos em outrosTextos.');
    }
    if (before !== after && !values.has(before)) values.set(before, after);
  }
  return values;
}

function renderDocument(source, changes) {
  // O HTML exportado quebra frases em várias linhas. O React recebe as mesmas
  // frases em uma linha só, então normalizamos espaços apenas na busca do HTML.
  const htmlValues = new Map([...changes.values].map(([before, after]) => [
    before.replace(/\s+/g, ' '), after,
  ]));
  const htmlPattern = new RegExp([...htmlValues.keys()].sort((a, b) => b.length - a.length).map((value) =>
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

export async function serveEditableCopy(request, response, next) {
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
        // Outros módulos podem ter legendas próprias, inclusive as desenhadas
        // no canvas. Só intervenha neles se houver uma substituição configurada.
        const otherChunk = !file && /^\/_next\/static\/immutable\/chunks\/[\w-]+\.js$/.test(pathname);
        if (!file && !otherChunk) return next();
        try {
          if (otherChunk) {
            const { outrosTextos = {} } = JSON.parse(await readFile(new URL('conteudo.json', directory), 'utf8'));
            const entries = Object.entries(outrosTextos).filter(([before, after]) => before !== after && before.trim() && typeof after === 'string' && after.trim());
            if (!entries.length) return next();

            const replacements = new Map(entries.map(([before, after]) => [JSON.stringify(before), JSON.stringify(after)]));
            const pattern = new RegExp([...replacements.keys()].map(escapeRegex).join('|'), 'g');
            const source = await readFile(new URL(pathname.slice(1), directory), 'utf8');
            const body = source.replace(pattern, (value) => replacements.get(value));
            if (body === source) return next();
            response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
            response.setHeader('Cache-Control', 'no-store');
            response.end(request.method === 'HEAD' ? undefined : body);
            return;
          }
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
          const pattern = new RegExp([...values.keys()].sort((a, b) => b.length - a.length).map(escapeRegex).join('|'), 'g');
          const isHtml = file.endsWith('.html');
          const localized = !values.size ? source : isHtml
            ? renderDocument(source, { values, pattern })
            : source.replace(pattern, (value) => escapeJson(values.get(value)));
          // A versão inicial e o componente React precisam renderizar o mesmo nome.
          let body = isHtml
            ? localized.replace(/(--word-sink[^>]*>\s*)G-?Canvas(?=<\/div>)/g, (_, prefix) => prefix + escapeHtml(name))
            : localized.replace(/(--word-sink[^}]*\},children:)n\.f\.name/, (_, prefix) => prefix + JSON.stringify(name));

          // Troque só as etiquetas numeradas do card. A expressão "Quadro de
          // Hipóteses" também aparece em outras seções e continua valendo lá.
          const { fonte1, fonte2 } = copy.cardMentor;
          if ([fonte1, fonte2].some((value) => typeof value !== 'string' || !value.trim())) {
            throw new Error('Preencha cardMentor.fonte1 e cardMentor.fonte2.');
          }
          body = isHtml
            ? body
              .replace(/(>1<\/span>)\s*Entrevistas\s+de\s+campo/, (_, prefix) => prefix + escapeHtml(fonte1))
              .replace(/(>2<\/span>)\s*Quadro\s+de\s+Hipóteses/, (_, prefix) => prefix + escapeHtml(fonte2))
            : body.replace(/\["Entrevistas de campo",\s*"Quadro de Hipóteses"\]/, () => JSON.stringify([fonte1, fonte2]));

          if (!Array.isArray(copy.jornada) || copy.jornada.length !== 5 ||
              copy.jornada.some((etapa) => [etapa?.nome, etapa?.comentario].some((valor) => typeof valor !== 'string' || !valor.trim()))) {
            throw new Error('Preencha os cinco nomes e comentários em jornada.');
          }
          const mapa = copy.mapaProjeto;
          const textoValido = (value) => typeof value === 'string' && Boolean(value.trim());
          if (!mapa || ![mapa.titulo, mapa.descricao, mapa.centro, mapa.botao].every(textoValido) ||
              !Array.isArray(mapa.ferramentas) || mapa.ferramentas.length !== 12 ||
              mapa.ferramentas.some((item) => ![item?.nome, item?.descricao].every(textoValido))) {
            throw new Error('Preencha os textos e as doze ferramentas em mapaProjeto.');
          }
          const briefing = copy.briefing;
          if (![briefing?.chamada, briefing?.titulo].every(textoValido)) {
            throw new Error('Preencha a chamada e o título em briefing.');
          }
          const formas = copy.formasDeUsar;
          if (![formas?.chamada, formas?.titulo].every(textoValido) ||
              !Array.isArray(formas.opcoes) || formas.opcoes.length !== 2 ||
              formas.opcoes.some((opcao) => ![opcao?.nome, opcao?.titulo, opcao?.descricao, opcao?.botao].every(textoValido) ||
                !Array.isArray(opcao.topicos) || !opcao.topicos.length || !opcao.topicos.every(textoValido))) {
            throw new Error('Preencha as duas opções em formasDeUsar.');
          }
 nick
          const mentor = copy.mentorDemonstracao;
          if (![mentor?.projeto, mentor?.titulo, mentor?.introducao, mentor?.proposta].every(textoValido) ||
              !Array.isArray(mentor.modos) || mentor.modos.length !== 2 ||
              mentor.modos.some((modo) => ![modo?.nome, modo?.descricao, modo?.resposta, modo?.pergunta].every(textoValido))) {
            throw new Error('Preencha o nome, a proposta e os dois modos da demonstração do Mentor.');
          }
          const jornada = { titulo: copy.tituloJornada, etapas: copy.jornada, mapa, briefing, mentor, formas };
          const componentes = await Promise.all(['Jornada.jsx', 'MapaProjeto.jsx', 'MentorDemonstracao.jsx', 'Briefing.jsx', 'FormasDeUsar.jsx'].map((file) =>

          const mentor = copy.mentorSafraLink;
          if (![mentor?.titulo, mentor?.introducao, mentor?.proposta].every(textoValido) ||
              !Array.isArray(mentor.modos) || mentor.modos.length !== 2 ||
              mentor.modos.some((modo) => ![modo?.nome, modo?.descricao, modo?.resposta, modo?.pergunta].every(textoValido))) {
            throw new Error('Preencha a proposta da SafraLink e os dois modos do Mentor.');
          }
          const jornada = { titulo: copy.tituloJornada, etapas: copy.jornada, mapa, briefing, mentor, formas };
          const componentes = await Promise.all(['Jornada.jsx', 'MapaProjeto.jsx', 'MentorSafraLink.jsx', 'Briefing.jsx', 'FormasDeUsar.jsx'].map((file) =>
 main
            readFile(new URL(file, directory), 'utf8')));
          const { code: jornadaCode } = await transformWithEsbuild(componentes.join('\n'), 'JornadaComMapa.jsx', { loader: 'jsx', jsx: 'transform' });
          // A mesma estrutura gera o HTML inicial e assume a interação no React.
          // A troca acontece só na resposta do servidor. O chunk no disco fica intacto.
          if (isHtml) {
            const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(jornadaCode + '\nexport default JornadaComMapa;').toString('base64');
            const { default: JornadaComMapa } = await import(moduleUrl);
            const ReactForMarkup = { ...React, useLayoutEffect: React.useEffect };
            const markup = renderToString(React.createElement(JornadaComMapa, { React: ReactForMarkup, ...jornada }));
            body = body.replace(/<section id="how-it-works"[^>]*>[\s\S]*?<\/section>/, () => markup);
          } else {
            const moduleBody = `17108, e => { "use strict"; const React = e.i(71645); const FundoOriginalDaHero = e.i(40734).f; ${jornadaCode}
              e.s(["Layers", 0, () => React.createElement(JornadaComMapa, { React, ...${JSON.stringify(jornada)} })]);
            }, 15127, e =>`;
            body = body.replace(/17108, e => \{[\s\S]*?\}, 15127, e =>/, () => moduleBody);
          }

          // Retire o bloco antigo de depoimentos do template.
          body = isHtml
            ? body.replace(/<section id="customers"[^>]*>[\s\S]*?<\/section>/, '')
            : body.replace(/10719, e => \{[\s\S]*?\}, 10590, e =>/,
              '10719, e => { e.s(["Testimonials", 0, () => null]); }, 10590, e =>');

          if (!isHtml) {
            // Conecte o componente editável ao React que já está na exportação.
            const card = await readFile(new URL('CardIdeacao.jsx', directory), 'utf8');
            const { code } = await transformWithEsbuild(card, 'CardIdeacao.jsx', { loader: 'jsx', jsx: 'transform' });
            body = body.replace('/* @card-ideacao */', () => code);

            // Edite o texto do botão no index.html. O React usa o mesmo rótulo
            // quando assume o cabeçalho, para a edição não sumir após carregar.
            const html = await readFile(new URL('index.html', directory), 'utf8');
            const label = html.match(/<a\b[^>]*\bid="gcanvas-botao-cabecalho"[^>]*>([^<]*)<\/a>/)?.[1]
              .trim().replace(/\s+/g, ' ').replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, entity) => ({
                amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'",
              })[entity]);
            if (!label) throw new Error('Preencha o texto do botão do cabeçalho no index.html.');
            body = body.replace('"__GCANVAS_BOTAO_CABECALHO__"', () => JSON.stringify(values.get(label) ?? label));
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
}

export function editableCopy() {
  return {
    name: 'gcanvas-editable-copy',
    configurePreviewServer(server) {
      server.middlewares.use(serveEditableCopy);
    },
  };
}
