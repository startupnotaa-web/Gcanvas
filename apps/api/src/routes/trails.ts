import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { trails, type Trail } from '../data/trails';
import { metodologiaDe, textoReferenciasTrilha } from '@gcanvas/shared';
import { z } from 'zod';

const updateProgressSchema = z.object({
  progresso: z.number().min(0).max(100)
});

/** A última etapa ("Ir além") vem do catálogo de metodologias, a fonte única das referências. */
export function comReferencias(trail: Trail): Trail {
  const m = metodologiaDe(trail.id);
  if (!m) return trail;
  const etapa = { title: 'Metodologia e referências', content: textoReferenciasTrilha(m) };
  const semIrAlem = trail.steps.filter((s) => s.title !== 'Ir além');
  return { ...trail, steps: [...semIrAlem, etapa] };
}

export async function trailRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.get('/', async () => {
    return trails.map(t => ({
      id: t.id,
      modulo: t.modulo,
      stepCount: comReferencias(t).steps.length
    }));
  });

  app.get('/:moduloId', async (request, reply) => {
    const { moduloId } = request.params as { moduloId: string };
    const trail = trails.find(t => t.id === moduloId);
    if (!trail) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Trilha não encontrada' } });
    }
    
    const userId = (request.user as any).sub;
    const progress = await prisma.trailProgress.findFirst({
      where: { user_id: userId, trilha_id: moduloId }
    });
    
    return {
      ...comReferencias(trail),
      progresso: progress?.progresso || 0
    };
  });

  app.put('/:moduloId/progress', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { moduloId } = request.params as { moduloId: string };
    const { progresso } = updateProgressSchema.parse(request.body);

    const trail = trails.find(t => t.id === moduloId);
    if (!trail) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Trilha não encontrada' } });
    }

    const progress = await prisma.trailProgress.findFirst({
      where: { user_id: userId, trilha_id: moduloId }
    });

    if (progress) {
      return prisma.trailProgress.update({
        where: { id: progress.id },
        data: { progresso }
      });
    } else {
      return prisma.trailProgress.create({
        data: {
          user_id: userId,
          trilha_id: moduloId,
          progresso
        }
      });
    }
  });
}
