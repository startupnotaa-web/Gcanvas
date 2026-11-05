import { UserPlano } from '@prisma/client';
import { redis } from './redis';

export class AiLimitReachedError extends Error {
  code = 'AI_LIMIT_REACHED';
  statusCode = 429;
  constructor(message: string) {
    super(message);
    this.name = 'AiLimitReachedError';
  }
}

export async function checkFieldSuggestLimit(userId: string, plano: UserPlano) {
  if (plano === UserPlano.INSTITUCIONAL || plano === UserPlano.ENTERPRISE) {
    return; // Ilimitado
  }

  const maxPerDay = plano === UserPlano.PRO ? 200 : 10; // FREE: 10/dia, PRO: 200/dia
  const today = new Date().toISOString().split('T')[0];
  const key = `ratelimit:suggest:${userId}:${today}`;

  const currentCount = await redis.incr(key);
  if (currentCount === 1) {
    await redis.expire(key, 86400); // Expirar em 24h
  }

  if (currentCount > maxPerDay) {
    throw new AiLimitReachedError(
      `Limite diário de sugestões por campo atingido para o plano ${plano} (${maxPerDay}/dia). Faça upgrade para continuar.`
    );
  }
}

export async function checkDiagnosticLimit(userId: string, plano: UserPlano) {
  if (plano === UserPlano.INSTITUCIONAL || plano === UserPlano.ENTERPRISE) {
    return; // Ilimitado
  }

  const maxPerMonth = plano === UserPlano.PRO ? 50 : 5; // FREE: 5/mês, PRO: 50/mês
  const monthKey = new Date().toISOString().slice(0, 7); // YYYY-MM
  const key = `ratelimit:diagnostic:${userId}:${monthKey}`;

  const currentCount = await redis.incr(key);
  if (currentCount === 1) {
    await redis.expire(key, 2592000); // 30 dias
  }

  if (currentCount > maxPerMonth) {
    throw new AiLimitReachedError(
      `Limite mensal de diagnósticos estratégicos atingido para o plano ${plano} (${maxPerMonth}/mês). Faça upgrade para continuar.`
    );
  }
}
