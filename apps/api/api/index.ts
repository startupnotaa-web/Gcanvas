import type { IncomingMessage, ServerResponse } from 'http';
import { app } from '../src/app';

// Função serverless da Vercel: cada requisição é entregue ao Fastify já pronto.
let ready: Promise<unknown> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!ready) ready = app.ready();
  await ready;
  app.server.emit('request', req, res);
}
