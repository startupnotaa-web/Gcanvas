import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';
import { createProjectSchema, updateProjectSchema, updateModuleDataSchema } from '@gcanvas/shared';

export async function projectRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.get('/', async (request) => {
    const userId = (request.user as any).sub;
    return prisma.project.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: { updated_at: 'desc' }
    });
  });

  app.post('/', async (request) => {
    const userId = (request.user as any).sub;
    const data = createProjectSchema.parse(request.body);
    return prisma.project.create({
      data: { ...data, user_id: userId }
    });
  });

  app.get('/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    
    const project = await prisma.project.findFirst({
      where: { id, user_id: userId, deleted_at: null },
      include: { modules: true }
    });

    if (!project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
    return project;
  });

  app.put('/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const data = updateProjectSchema.parse(request.body);

    const project = await prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
    if (!project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    return prisma.project.update({
      where: { id },
      data
    });
  });

  app.delete('/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const project = await prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
    if (!project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    await prisma.project.update({
      where: { id },
      data: { deleted_at: new Date() }
    });

    return { success: true };
  });

  app.put('/:id/modules/:modulo', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id, modulo } = request.params as { id: string; modulo: string };
    const data = updateModuleDataSchema.parse(request.body);

    const project = await prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
    if (!project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const moduleData = await prisma.moduleData.upsert({
      where: { project_id_modulo: { project_id: id, modulo } },
      update: { campos: data.campos, pct_completo: data.pct_completo },
      create: {
        project_id: id,
        modulo,
        campos: data.campos,
        pct_completo: data.pct_completo || 0
      }
    });

    return moduleData;
  });
}
