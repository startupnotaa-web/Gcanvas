import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export async function settingsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request, reply) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: (request.user as any).sub },
        include: {
          social_links: true,
          notif_prefs: true,
          login_history: {
            orderBy: { created_at: 'desc' },
            take: 5
          }
        }
      });
      return user;
    } catch (error) {
      console.error("SETTINGS ERROR:", error);
      return reply.status(500).send({ message: 'Erro ao buscar configurações' });
    }
  });

  fastify.put('/perfil', async (request, reply) => {
    try {
      const { nome, telefone, cargo, avatar_url, social_links } = request.body as any;
      const user = await prisma.user.update({
        where: { id: (request.user as any).sub },
        data: {
          nome,
          telefone,
          cargo,
          avatar_url,
          social_links: {
            upsert: {
              create: social_links || {},
              update: social_links || {}
            }
          }
        }
      });
      return user;
    } catch (error) {
      console.error("SETTINGS ERROR:", error);
      return reply.status(500).send({ message: 'Erro ao atualizar perfil', error: (error as Error).message });
    }
  });

  fastify.put('/notificacoes', async (request, reply) => {
    try {
      const { email_marketing, email_updates, push_notif } = request.body as any;
      const prefs = await prisma.notificationPref.upsert({
        where: { user_id: (request.user as any).sub },
        create: { user_id: (request.user as any).sub, email_marketing, email_updates, push_notif },
        update: { email_marketing, email_updates, push_notif }
      });
      return prefs;
    } catch (error) {
      console.error("SETTINGS ERROR:", error);
      return reply.status(500).send({ message: 'Erro ao atualizar notificações' });
    }
  });
}
