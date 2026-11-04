import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

// Na Vercel com Neon, POSTGRES_PRISMA_URL já vem com o pooler configurado
// para o Prisma (pgbouncer=true). Fora dela, usa DATABASE_URL.
const datasourceUrl = process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL;

export const prisma = global.prisma || new PrismaClient({ datasourceUrl });

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}
