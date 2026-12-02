import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { redis } from '../lib/redis';
import { checkProjectAccess } from '../lib/projectAccess';
import { montarContexto } from '../lib/aprofundar';
import { conversarComMentor, conversarComMentorInicial } from '../services/ai';
import {
  MODOS_MENTOR,
  LIMITE_MENSAGEM,
  LIMITE_DIARIO,
  apagarHistorico,
  lerHistorico,
  reservarMensagem,
  salvarTroca,
} from '../lib/mentor';

const conversaSchema = z.object({
  mensagem: z.string().trim().min(1).max(LIMITE_MENSAGEM),
  modo: z.enum(MODOS_MENTOR as [string, ...string[]]).default('socratico'),
  modulo: z.string().max(60).optional(),
});

const naoEncontrado = { error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } };

const conversaInicialSchema = z.object({
  mensagem: z.string().trim().min(1).max(LIMITE_MENSAGEM),
  historico: z.array(z.object({
    papel: z.enum(['aluno', 'mentor']),
    texto: z.string().min(1).max(6000),
  })).max(10).default([]),
});

/**
 * Mentor IA: conversa sobre o projeto inteiro. Resposta completa (sem streaming).
 * Prefixo /api/projects: POST/GET/DELETE /:id/mentor.
 */
export async function mentorRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.post('/mentor/inicial', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (request) => {
    const userId = (request.user as { sub: string }).sub;
    const { mensagem, historico } = conversaInicialSchema.parse(request.body);
    const reserva = await reservarMensagem(redis, userId);
    try {
      return await conversarComMentorInicial(mensagem, historico);
    } catch (error) {
      await reserva.devolver();
      throw error;
    }
  });

  app.get('/:id/mentor', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);
    return { mensagens: await lerHistorico(redis, userId, id), limiteDiario: LIMITE_DIARIO };
  });

  app.delete('/:id/mentor', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);
    await apagarHistorico(redis, userId, id);
    return { ok: true };
  });

  app.post('/:id/mentor', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const body = conversaSchema.parse(request.body);

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);

    const projeto = await prisma.project.findUnique({ where: { id }, include: { modules: true } });
    if (!projeto) return reply.status(404).send(naoEncontrado);

    // Reserva a mensagem do dia antes de chamar a IA; se a IA falhar, devolve a reserva.
    const reserva = await reservarMensagem(redis, userId);
    try {
      const historico = await lerHistorico(redis, userId, id);
      const resposta = await conversarComMentor({
        modo: body.modo as any,
        nomeProjeto: projeto.nome,
        contexto: montarContexto(projeto.modules),
        mensagem: body.mensagem,
        historico,
        modulo: body.modulo,
      });
      await salvarTroca(redis, userId, id, historico, body.mensagem, resposta);
      return { resposta, restantesHoje: reserva.restantes };
    } catch (err) {
      await reserva.devolver();
      throw err;
    }
  });
}
