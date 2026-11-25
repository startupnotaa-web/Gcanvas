import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { EIXOS, MODULO_INCUBACAO, validarNota } from '@gcanvas/shared';
import { prisma } from '../lib/prisma';

/** Módulos cujo conteúdo o painel precisa; dos outros, só o % e a data. */
const COM_CONTEUDO = new Set(['ideacao', 'hipoteses', 'pmf', 'estagio', MODULO_INCUBACAO]);
const MAX_NOTAS = 500;

const notaSchema = z.object({
  eixo: z.enum(EIXOS.map((e) => e.id) as [string, ...string[]]),
  nota: z.number().int().min(1).max(5),
  justificativa: z.string().trim().min(20).max(1000),
  evidencias: z.array(z.string().trim().min(1).max(300)).min(1).max(10),
});

/**
 * Painel da turma do piloto: os projetos em que a pessoa foi convidada como mentora (convite aceito).
 * Mentor vê e lança notas dos cinco eixos; não edita o projeto. Prefixo /api/incubacao.
 */
export async function incubacaoRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  const comoMentor = (userId: string) => ({ some: { user_id: userId, papel: 'MENTOR' as const, aceito_em: { not: null } } });

  app.get('/projetos', async (request) => {
    const userId = (request.user as any).sub as string;
    const projetos = await prisma.project.findMany({
      where: { deleted_at: null, members: comoMentor(userId) },
      include: { user: { select: { nome: true } }, modules: { select: { modulo: true, campos: true, pct_completo: true, updated_at: true } } },
      orderBy: { nome: 'asc' },
    });
    return projetos.map((p) => ({
      id: p.id,
      nome: p.nome,
      setor: p.setor,
      dono: p.user.nome,
      atualizadoEm: p.updated_at.toISOString(),
      modulos: Object.fromEntries(
        p.modules.map((m) => [m.modulo, { campos: COM_CONTEUDO.has(m.modulo) ? m.campos : null, pct: m.pct_completo, atualizadoEm: m.updated_at.toISOString() }]),
      ),
    }));
  });

  app.post('/projetos/:id/notas', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (request, reply) => {
    const userId = (request.user as any).sub as string;
    const { id } = request.params as { id: string };
    const corpo = notaSchema.parse(request.body);

    const projeto = await prisma.project.findFirst({ where: { id, deleted_at: null, members: comoMentor(userId) }, select: { id: true } });
    if (!projeto) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado na sua turma' } });

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { nome: true } });
    const mentor = user?.nome ?? 'Mentor';
    const erros = validarNota({ ...corpo, mentor });
    if (erros.length) return reply.status(400).send({ error: { code: 'NOTA_INVALIDA', message: erros.join(' ') } });

    const nova = {
      id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      ...corpo,
      mentor,
      mentor_id: userId,
      data: new Date().toISOString().slice(0, 10),
    };
    const atual = await prisma.moduleData.findUnique({ where: { project_id_modulo: { project_id: id, modulo: MODULO_INCUBACAO } } });
    const anteriores = Array.isArray((atual?.campos as any)?.notas) ? (atual!.campos as any).notas : [];
    const notas = [...anteriores, nova].slice(-MAX_NOTAS);
    await prisma.moduleData.upsert({
      where: { project_id_modulo: { project_id: id, modulo: MODULO_INCUBACAO } },
      create: { project_id: id, modulo: MODULO_INCUBACAO, campos: { notas }, pct_completo: 0 },
      update: { campos: { notas } },
    });
    await prisma.projectActivity.create({
      data: { project_id: id, autor_id: userId, tipo: 'NOTA_MENTOR', descricao: `Nota ${corpo.nota} no eixo ${corpo.eixo}` },
    });
    return nova;
  });
}
