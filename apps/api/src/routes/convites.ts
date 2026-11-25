import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { tokenValido } from '../lib/convite';

const aceitarSchema = z.object({ t: z.string().min(10).max(200) });
const invalido = { error: { code: 'CONVITE_INVALIDO', message: 'Este convite não vale mais. Peça um novo link a quem convidou você.' } };

/**
 * Aceite de convite por link. Quem abre o link precisa estar logado; o token prova que o link
 * veio do dono do projeto. O convite vale uma vez: depois de aceito, o link deixa de funcionar.
 * Prefixo /api/convites.
 */
export async function convitesRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  const limite = { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } };

  /** Mostra para quem abriu o link o que está sendo aceito, antes de aceitar. */
  app.get('/:memberId', limite, async (request, reply) => {
    const { memberId } = request.params as { memberId: string };
    const { t } = request.query as { t?: string };
    if (!tokenValido(memberId, t, env.JWT_ACCESS_SECRET)) return reply.status(404).send(invalido);
    const m = await prisma.projectMember.findUnique({
      where: { id: memberId },
      include: { project: { select: { nome: true, deleted_at: true, user_id: true, user: { select: { nome: true } } } } },
    });
    if (!m || m.aceito_em || m.project.deleted_at) return reply.status(404).send(invalido);
    return { projeto: m.project.nome, convidadoPor: m.project.user.nome, papel: m.papel, email: m.email };
  });

  app.post('/:memberId/aceitar', limite, async (request, reply) => {
    const userId = (request.user as any).sub as string;
    const { memberId } = request.params as { memberId: string };
    const { t } = aceitarSchema.parse(request.body);
    if (!tokenValido(memberId, t, env.JWT_ACCESS_SECRET)) return reply.status(404).send(invalido);

    const m = await prisma.projectMember.findUnique({ where: { id: memberId }, include: { project: { select: { id: true, user_id: true, deleted_at: true } } } });
    if (!m || m.aceito_em || m.project.deleted_at) return reply.status(404).send(invalido);
    if (m.project.user_id === userId) {
      return reply.status(409).send({ error: { code: 'CONVITE_DONO', message: 'Você já é dono deste projeto.' } });
    }
    const jaMembro = await prisma.projectMember.findFirst({ where: { project_id: m.project_id, user_id: userId } });
    if (jaMembro) {
      return reply.status(409).send({ error: { code: 'CONVITE_JA_MEMBRO', message: 'Você já tem acesso a este projeto.' } });
    }

    // Aceita só se ninguém aceitou antes (evita duas pessoas usarem o mesmo link ao mesmo tempo).
    const r = await prisma.projectMember.updateMany({
      where: { id: memberId, aceito_em: null },
      data: { user_id: userId, aceito_em: new Date() },
    });
    if (r.count === 0) return reply.status(404).send(invalido);

    await prisma.projectActivity.create({
      data: { project_id: m.project_id, autor_id: userId, tipo: 'TEAM_JOIN', descricao: `Aceitou o convite (${m.email ?? 'link'})` },
    });
    return { projectId: m.project_id, papel: m.papel };
  });
}
