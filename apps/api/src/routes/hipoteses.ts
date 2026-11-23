import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { lerHipoteses, MODULO_HIPOTESES } from '@gcanvas/shared';
import { prisma } from '../lib/prisma';
import { checkProjectAccess } from '../lib/projectAccess';
import { montarContexto } from '../lib/aprofundar';
import { resumirEvidencias, roteiroEntrevista, sugerirHipoteses } from '../services/ai';

const naoEncontrado = { error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } };

const roteiroSchema = z.object({
  hipotese: z.string().trim().min(3).max(400),
  experimento: z.string().max(500).optional().default(''),
});

const resumoSchema = z.object({
  hipotese: z.string().trim().min(3).max(400),
  criterio: z.string().max(400).optional().default(''),
  evidencias: z
    .array(z.object({ tipo: z.string().max(30), resumo: z.string().trim().min(1).max(1500) }))
    .min(1)
    .max(20),
});

/**
 * IA do Quadro de Hipóteses. Os dados das hipóteses ficam no módulo "hipoteses" (salvo pela rota de
 * módulos); estas rotas só pedem sugestões. Prefixo /api/projects.
 */
export async function hipotesesRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  const limite = { config: { rateLimit: { max: 8, timeWindow: '1 minute' } } };

  app.post('/:id/hipoteses/sugerir', limite, async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { hasAccess } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);
    const projeto = await prisma.project.findUnique({ where: { id }, include: { modules: true } });
    if (!projeto) return reply.status(404).send(naoEncontrado);
    const atuais = lerHipoteses(projeto.modules.find((m) => m.modulo === MODULO_HIPOTESES)?.campos);
    const sugestoes = await sugerirHipoteses(
      projeto.nome,
      montarContexto(projeto.modules, MODULO_HIPOTESES),
      atuais.map((h) => h.texto),
    );
    return { sugestoes };
  });

  app.post('/:id/hipoteses/roteiro', limite, async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const body = roteiroSchema.parse(request.body);
    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);
    return roteiroEntrevista(body.hipotese, body.experimento);
  });

  app.post('/:id/hipoteses/resumir', limite, async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const body = resumoSchema.parse(request.body);
    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send(naoEncontrado);
    return resumirEvidencias(body.hipotese, body.criterio, body.evidencias);
  });
}
