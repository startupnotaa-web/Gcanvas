import { FastifyInstance } from 'fastify';
import { prisma } from '../../apps/api/src/lib/prisma';
import { randomUUID } from 'crypto';

async function run() {
  const user = await prisma.user.create({
    data: {
      nome: 'Test', email: `test-${randomUUID()}@test.com`, senha: 'pwd', perfil: 'EMPREENDEDOR'
    }
  });

  try {
    const res = await prisma.user.update({
      where: { id: user.id },
      data: {
        nome: 'New',
        social_links: {
          upsert: {
            create: {},
            update: {}
          }
        }
      }
    });
    console.log("Success");
  } catch (err: any) {
    console.error("Prisma error:", err.message);
  }
}
run();
