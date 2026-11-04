import type { IncomingMessage, ServerResponse } from 'http';

// Função serverless da Vercel. O app é empacotado em dist-vercel/app.js pelo
// script build:vercel (esbuild), que já inclui o @gcanvas/shared compilado.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { app } = require('../dist-vercel/app.js');

let ready: Promise<unknown> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!ready) ready = app.ready();
  await ready;
  app.server.emit('request', req, res);
}
