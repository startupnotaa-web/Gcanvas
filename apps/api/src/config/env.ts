import { z } from 'zod';
import { logger } from '../lib/logger';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3333'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  KV_URL: z.string().url().optional(),
  GEMINI_API_KEY: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_REFRESH_SECRET: z.string().min(1),
  COOKIE_SECRET: z.string().min(1),
  FRONTEND_URL: z.string().url(),
  ALLOWED_ORIGINS: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().optional(),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  logger.error(
    { issues: parseResult.error.issues },
    '❌ Variáveis de ambiente obrigatórias não configuradas ou inválidas. O servidor será encerrado.'
  );
  console.error('❌ Missing or invalid environment variables:', parseResult.error.format());
  process.exit(1);
}

export const env = parseResult.data;
