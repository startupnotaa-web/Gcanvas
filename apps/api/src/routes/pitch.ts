import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { pitchFormats } from '../data/pitchFormats';

export async function pitchRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.get('/formats', async (request, reply) => {
    return pitchFormats;
  });

  app.get('/:pitchId', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { pitchId } = request.params as { pitchId: string };
    
    const pitch = await prisma.pitch.findFirst({
      where: { id: pitchId },
      include: { project: true }
    });

    if (!pitch || pitch.project.user_id !== userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Pitch não encontrado' } });
    }

    return pitch;
  });

  app.delete('/:pitchId', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { pitchId } = request.params as { pitchId: string };
    
    const pitch = await prisma.pitch.findFirst({
      where: { id: pitchId },
      include: { project: true }
    });

    if (!pitch || pitch.project.user_id !== userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Pitch não encontrado' } });
    }

    await prisma.pitch.delete({
      where: { id: pitchId }
    });

    return { success: true };
  });
}
