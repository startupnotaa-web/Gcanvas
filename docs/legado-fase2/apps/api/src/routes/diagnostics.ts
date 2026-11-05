import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { checkDiagnosticLimit } from '../lib/rateLimit';
import { aiService } from '../services/ai';

export async function diagnosticRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  // Gerar novo diagnóstico estratégico do projeto
  app.post('/projects/:id/diagnostics', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      // Pega usuário do token
      const currentUser = await prisma.user.findUnique({ where: { id: userId } });
      if (currentUser) {
        await checkDiagnosticLimit(userId, currentUser.plano);
      }
    } else {
      await checkDiagnosticLimit(userId, user.plano);
    }

    const project = await prisma.project.findFirst({
      where: { id, user_id: userId, deleted_at: null },
      include: { modules: true }
    });

    if (!project) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
    }

    // Monta dados dos módulos para o prompt
    const projectContext = project.modules.length > 0
      ? project.modules.map(m => `=== Módulo: ${m.modulo} (${m.pct_completo}% concluído) ===\n${JSON.stringify(m.campos, null, 2)}`).join('\n\n')
      : `Nome: ${project.nome}\nSetor: ${project.setor}\nEstágio: ${project.estagio}\nObjetivo: ${project.objetivo}\n(Nenhum módulo preenchido ainda)`;

    try {
      const { result, tokensUsed } = await aiService.diagnoseProject({ projectContext });

      const snapshot = project.modules.reduce((acc: any, m) => {
        acc[m.modulo] = { pct: m.pct_completo, campos: m.campos };
        return acc;
      }, {});

      const payloadResultado = {
        ...result,
        tokens_used: tokensUsed,
        snapshot,
      };

      // Salva no banco de dados
      const diagnostic = await prisma.diagnostic.create({
        data: {
          project_id: id,
          resultado: payloadResultado as any,
        }
      });

      // Atualiza o score_ia e a maturidade no Projeto
      await prisma.project.update({
        where: { id },
        data: {
          score_ia: result.score,
          maturidade: result.nivel,
        }
      });

      // Registra no ActivityLog
      await prisma.activityLog.create({
        data: {
          user_id: userId,
          acao: 'DIAGNOSTICO_GERADO',
          detalhes: {
            project_id: id,
            diagnostic_id: diagnostic.id,
            score: result.score,
            nivel: result.nivel,
            tokens_used: tokensUsed
          }
        }
      });

      return diagnostic;
    } catch (err: any) {
      return reply.status(502).send({
        error: {
          code: 'AI_DIAGNOSTIC_ERROR',
          message: err.message || 'Falha ao processar o diagnóstico estratégico com a IA.'
        }
      });
    }
  });

  // Histórico de diagnósticos do projeto
  app.get('/projects/:id/diagnostics', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const project = await prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
    if (!project) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
    }

    return prisma.diagnostic.findMany({
      where: { project_id: id },
      orderBy: { created_at: 'desc' }
    });
  });

  // Detalhe de um diagnóstico por ID
  app.get('/diagnostics/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const diagnostic = await prisma.diagnostic.findUnique({
      where: { id },
      include: { project: true }
    });

    if (!diagnostic || diagnostic.project.user_id !== userId) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Diagnóstico não encontrado' } });
    }

    return diagnostic;
  });
}
