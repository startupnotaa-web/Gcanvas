import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import oauthPlugin from '@fastify/oauth2';
import { ZodError } from 'zod';
import { env } from './config/env';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { redis } from './lib/redis';
import { authRoutes } from './routes/auth';
import { projectRoutes } from './routes/projects';
import { trailRoutes } from './routes/trails';
import { settingsRoutes } from './routes/settings';
import { mentorRoutes } from './routes/mentor';
import { hipotesesRoutes } from './routes/hipoteses';
import { convitesRoutes } from './routes/convites';
import { incubacaoRoutes } from './routes/incubacao';
import { exportRoutes } from './routes/exportRoutes';
import { pitchRoutes } from './routes/pitch';

const app = fastify({ logger });

const allowedOrigins = env.ALLOWED_ORIGINS 
  ? env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:3000', 'https://gcanvas.app', 'https://www.gcanvas.app'];

app.register(cors, {
  origin: allowedOrigins,
  credentials: true,
});

app.register(helmet);

app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute'
});

app.register(jwt, {
  secret: env.JWT_ACCESS_SECRET
});

app.register(cookie, {
  secret: env.COOKIE_SECRET,
  parseOptions: {
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax'
  }
});

app.register(oauthPlugin, {
  name: 'googleOAuth2',
  credentials: {
    client: {
      id: env.GOOGLE_CLIENT_ID || '',
      secret: env.GOOGLE_CLIENT_SECRET || ''
    },
    auth: oauthPlugin.GOOGLE_CONFIGURATION
  },
  startRedirectPath: '/api/auth/oauth/google',
  callbackUri: env.GOOGLE_CALLBACK_URL || 'http://localhost:3333/api/auth/oauth/google/callback',
  scope: ['openid', 'email', 'profile'],
});

app.register(authRoutes, { prefix: '/api/auth' });
app.register(projectRoutes, { prefix: '/api/projects' });
app.register(exportRoutes, { prefix: '/api/projects' });
app.register(mentorRoutes, { prefix: '/api/projects' });
app.register(hipotesesRoutes, { prefix: '/api/projects' });
app.register(convitesRoutes, { prefix: '/api/convites' });
app.register(incubacaoRoutes, { prefix: '/api/incubacao' });
app.register(trailRoutes, { prefix: '/api/trails' });
app.register(pitchRoutes, { prefix: '/api/pitch' });
app.register(settingsRoutes, { prefix: '/api/settings' });

app.get('/health', async (request, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping();
    return reply.status(200).send({ status: 'ok', db: 'up', redis: 'up' });
  } catch (error) {
    return reply.status(503).send({ status: 'error', db: 'down', redis: 'down', error: (error as Error).message });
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

  if ((error as any).code === 'AI_UNAVAILABLE') {
    logger.warn({ tentativas: (error as any).attempts }, 'ia: indisponível após retries e fallback');
    return reply.status(503).send({
      error: { code: 'AI_UNAVAILABLE', message: error.message }
    });
  }

  if ((error as any).code === 'MENTOR_LIMITE_DIARIO') {
    return reply.status(429).send({ error: { code: 'MENTOR_LIMITE_DIARIO', message: error.message } });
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
  
  if (env.NODE_ENV === 'production') {
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Erro interno do servidor'
      }
    });
  } else {
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Erro interno do servidor',
        stack: error.stack
      }
    });
  }
});

export { app };
