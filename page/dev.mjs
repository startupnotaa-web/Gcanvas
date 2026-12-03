import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const url = 'http://127.0.0.1:5180/';
const configFile = fileURLToPath(new URL('./preview.config.mjs', import.meta.url));

async function start() {
  const existing = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(2000) })
    .catch(() => null);
  if (existing?.headers.get('X-GCanvas-Preview') === 'editable') {
    console.log(`A prévia já está rodando em ${url}`);
    return;
  }

  if (existing) {
    throw new Error('Outro servidor respondeu na porta 5180. Encerre esse servidor antes de iniciar a prévia.');
  }

  const server = await preview({ configFile });
  server.printUrls();
}

start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
