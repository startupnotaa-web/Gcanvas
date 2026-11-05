import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { redis } from '../lib/redis';
import { mentorChatSchema } from '@gcanvas/shared';
import { aiService } from '../services/ai';
import { FRAMEWORKS_CATALOG } from '../prompts/mentor';

export async function mentorRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  // Catálogo de 10 Frameworks
  app.get('/frameworks', async () => {
    return FRAMEWORKS_CATALOG;
  });

  // Histórico de conversa do Mentor
  app.get('/history/:projectId', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { projectId } = request.params as { projectId: string };

    const redisKey = `mentor:${userId}:${projectId}`;
    const rawHistory = await redis.get(redisKey);

    const history = rawHistory ? JSON.parse(rawHistory) : [];
    return history;
  });

  // Limpar histórico da conversa
  app.delete('/history/:projectId', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { projectId } = request.params as { projectId: string };

    const redisKey = `mentor:${userId}:${projectId}`;
    await redis.del(redisKey);

    return { success: true };
  });

  // Chat com streaming SSE
  app.post('/chat', async (request, reply) => {
    const userId = (request.user as any).sub;
    const body = mentorChatSchema.parse(request.body);

    // Verifica pertencimento do projeto
    const project = await prisma.project.findFirst({
      where: { id: body.project_id, user_id: userId, deleted_at: null },
      include: { modules: true }
    });

    if (!project) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
    }

    // Monta contexto dos módulos preenchidos do projeto
    const projectContext = project.modules.length > 0
      ? project.modules.map(m => `[Módulo ${m.modulo} (${m.pct_completo}% completo)]:\n${JSON.stringify(m.campos, null, 2)}`).join('\n\n')
      : 'Nenhum módulo preenchido ainda.';

    // Busca histórico no Redis (últimas 20 mensagens)
    const redisKey = `mentor:${userId}:${body.project_id}`;
    const rawHistory = await redis.get(redisKey);
    let fullHistory: Array<{ role: 'user' | 'model'; content: string; timestamp: string }> = rawHistory ? JSON.parse(rawHistory) : [];

    // Pega as últimas 10 para enviar ao Gemini
    const last10ForGemini = fullHistory.slice(-10).map(h => ({
      role: h.role,
      content: h.content
    }));

    // Configura Headers para SSE
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache, no-transform');
    reply.raw.setHeader('Connection', 'keep-alive');
    reply.raw.setHeader('X-Accel-Buffering', 'no');

    let fullModelResponse = '';

    try {
      fullModelResponse = await aiService.streamMentorChat({
        modo: body.modo,
        mensagem: body.mensagem,
        history: last10ForGemini,
        projectContext,
        onToken: (token) => {
          reply.raw.write(`event: token\ndata: ${JSON.stringify({ token })}\n\n`);
        },
        onSources: (sources) => {
          reply.raw.write(`event: sources\ndata: ${JSON.stringify({ sources })}\n\n`);
        }
      });

      // Salva no histórico do Redis
      const now = new Date().toISOString();
      fullHistory.push({ role: 'user', content: body.mensagem, timestamp: now });
      fullHistory.push({ role: 'model', content: fullModelResponse, timestamp: now });

      // Mantém no máximo 20 mensagens no histórico
      if (fullHistory.length > 20) {
        fullHistory = fullHistory.slice(-20);
      }

      await redis.set(redisKey, JSON.stringify(fullHistory), 'EX', 604800); // 7 dias

      reply.raw.write(`event: done\ndata: {}\n\n`);
      reply.raw.end();
    } catch (err: any) {
      reply.raw.write(`event: error\ndata: ${JSON.stringify({ error: err.message || 'Erro ao processar resposta do Mentor' })}\n\n`);
      reply.raw.end();
    }
  });
}
