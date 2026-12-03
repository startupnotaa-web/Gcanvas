import 'dotenv/config';
import { app } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';

// Entry point para execução local/Railway. Na Vercel, quem chama é api/index.ts.
app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .then(() => logger.info(`Server rodando na porta ${env.PORT}`))
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
