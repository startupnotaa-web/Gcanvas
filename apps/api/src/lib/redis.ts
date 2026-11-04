import { Redis } from 'ioredis';
import { logger } from './logger';

// Upstash (Marketplace da Vercel) cria REDIS_URL e/ou KV_URL (rediss://).
const redisUrl = process.env.REDIS_URL || process.env.KV_URL || 'redis://localhost:6379';

// Em serverless, falhar rápido é melhor do que deixar a requisição presa.
export const redis = new Redis(redisUrl, { maxRetriesPerRequest: 3 });

redis.on('error', (err) => {
  logger.error(err, 'Redis Client Error');
});

redis.on('connect', () => {
  logger.info('Connected to Redis');
});
