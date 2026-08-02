import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import oauthPlugin from '@fastify/oauth2';
import { ZodError } from 'zod';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { redis } from './lib/redis';
import { authRoutes } from './routes/auth';
import { projectRoutes } from './routes/projects';

const app = fastify({ logger });

app.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
});

app.register(helmet);

app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute'
});

app.register(jwt, {
  secret: process.env.JWT_SECRET || 'sua_chave_secreta_super_segura_aqui'
});

app.register(cookie);

app.register(oauthPlugin, {
  name: 'googleOAuth2',
  credentials: {
    client: {
      id: process.env.GOOGLE_CLIENT_ID || '',
      secret: process.env.GOOGLE_CLIENT_SECRET || ''
    },
    auth: oauthPlugin.GOOGLE_CONFIGURATION
  },
  startRedirectPath: '/api/auth/oauth/google',
  callbackUri: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3333/api/auth/oauth/google/callback',
  scope: ['openid', 'email', 'profile'],
});

app.register(authRoutes, { prefix: '/api/auth' });
app.register(projectRoutes, { prefix: '/api/projects' });

app.get('/health', async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping();
    return { status: 'ok', db: 'up', redis: 'up' };
  } catch (error) {
    return { status: 'error', db: 'down', redis: 'down' };
  }
});

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Erro de validação nos dados enviados',
        details: error.errors
      }
    });
  }

  if (error.statusCode === 429) {
    return reply.status(429).send({
      error: {
        code: 'RATE_LIMIT',
        message: 'Muitas requisições, tente novamente mais tarde'
      }
    });
  }

  logger.error(error);
  return reply.status(500).send({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Erro interno do servidor'
    }
  });
});

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3333;
    await app.listen({ port, host: '0.0.0.0' });
    logger.info(`Server rodando na porta ${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
