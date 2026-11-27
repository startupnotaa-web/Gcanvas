import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { checkProjectAccess } from '../lib/projectAccess';
import { montarContexto } from '../lib/aprofundar';
import { estrategiasFofa, rascunhoSumario, conferirCoerencia, sugerirRiscos } from '../services/ai';

const naoEncontrado = { error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } };

const fofaSchema = z.object({
  pares: z
    .array(
      z.object({
        quadrante: z.enum(['QI', 'QII', 'QIII', 'QIV']),
        interno: z.string().trim().min(1).max(300),
        externo: z.string().trim().min(1).max(300),
        nota: z.number().int().min(1).max(3),
      }),
    )
    .min(1)
    .max(8),
});

const coerenciaSchema = z.object({ briefing: z.string().trim().min(20).max(1500) });

/**
 * IA dos módulos do método: estratégias da FOFA, coerência da Síntese do negócio, rascunho do sumário executivo
 * e sugestão de riscos. Nada é salvo aqui: a tela mostra a sugestão e a pessoa decide se usa.
 * Prefixo /api/projects.
 */
export async function metodoRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  const limite = { config: { rateLimit: { max: 8, timeWindow: '1 minute' } } };

  /** Carrega o projeto se a pessoa tiver o papel mínimo; senão responde 404 (não revela se existe). */
  async function projetoCom(request: any, reply: any, papel: 'VIEWER' | 'EDITOR') {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { hasAccess } = await checkProjectAccess(id, userId, papel);
    if (!hasAccess) {
      reply.status(404).send(naoEncontrado);
      return null;
    }
    const projeto = await prisma.project.findUnique({ where: { id }, include: { modules: true } });
    if (!projeto) reply.status(404).send(naoEncontrado);
    return projeto;
  }

  app.post('/:id/metodo/fofa/estrategias', limite, async (request, reply) => {
    const { pares } = fofaSchema.parse(request.body);
    const projeto = await projetoCom(request, reply, 'VIEWER');
    if (!projeto) return;
    const estrategias = await estrategiasFofa(projeto.nome, pares);
    return { estrategias };
  });

  /** O briefing vem da tela (pode ainda não ter sido salvo). A IA só aponta incoerências e lacunas. */
  app.post('/:id/metodo/coerencia', limite, async (request, reply) => {
    const { briefing } = coerenciaSchema.parse(request.body);
    const projeto = await projetoCom(request, reply, 'VIEWER');
    if (!projeto) return;
    return conferirCoerencia(projeto.nome, briefing, montarContexto(projeto.modules, 'canvas'));
  });

  app.post('/:id/metodo/sumario', limite, async (request, reply) => {
    const projeto = await projetoCom(request, reply, 'EDITOR');
    if (!projeto) return;
    const sumario = await rascunhoSumario(projeto.nome, montarContexto(projeto.modules, 'pn_sumario'));
    return { sumario };
  });

  app.post('/:id/metodo/riscos', limite, async (request, reply) => {
    const projeto = await projetoCom(request, reply, 'EDITOR');
    if (!projeto) return;
    const modulo = projeto.modules.find((m) => m.modulo === 'pn_risco');
    let existentes: string[] = [];
    try {
      const bruto = (modulo?.campos as any)?.riscos_gut;
      const arr = typeof bruto === 'string' && bruto ? JSON.parse(bruto) : [];
      existentes = Array.isArray(arr) ? arr.map((r: any) => String(r?.risco ?? '')).filter(Boolean) : [];
    } catch {
      existentes = [];
    }
    const riscos = await sugerirRiscos(projeto.nome, montarContexto(projeto.modules, 'pn_risco'), existentes);
    return { riscos };
  });
}
