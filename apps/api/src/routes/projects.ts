import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';
import { createProjectSchema, updateProjectSchema, updateModuleDataSchema, MODULO_INCUBACAO } from '@gcanvas/shared';
import { z } from 'zod';
import { runDiagnostics, evaluatePmf, generatePitch, runMarketResearch, aprofundarCampo } from '../services/ai';
import { montarContexto, LIMITE_TEXTO_CAMPO } from '../lib/aprofundar';

import { checkProjectAccess } from '../lib/projectAccess';
import { env } from '../config/env';
import { PAPEIS_CONVITE, tokenConvite } from '../lib/convite';

const conviteSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  papel: z.enum(PAPEIS_CONVITE).default('MENTOR'),
});
const NOME_PAPEL: Record<string, string> = { MENTOR: 'mentor', VIEWER: 'leitor', EDITOR: 'editor' };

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
    const query = request.query as { search?: string, setor?: string, estagio?: string, sort?: string };

    const where: any = { 
      deleted_at: null,
      OR: [
        { user_id: userId },
        { members: { some: { user_id: userId, aceito_em: { not: null } } } }
      ]
    };
    if (query.search) {
      where.nome = { contains: query.search, mode: 'insensitive' };
    }
    if (query.setor) {
      where.setor = query.setor;
    }
    if (query.estagio) {
      where.estagio = query.estagio;
    }

    let orderBy: any = { updated_at: 'desc' };
    if (query.sort === 'alfabetica') {
      orderBy = { nome: 'asc' };
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: query.sort !== 'maturidade' ? orderBy : undefined,
      include: { modules: true }
    });

    if (query.sort === 'maturidade') {
      projects.sort((a, b) => {
        const matA = a.modules.reduce((sum, m) => sum + (m.pct_completo || 0), 0) / (a.modules.length || 1);
        const matB = b.modules.reduce((sum, m) => sum + (m.pct_completo || 0), 0) / (b.modules.length || 1);
        return matB - matA; // Descending
      });
    }

    return projects;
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
    
    const { hasAccess, project, role } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    // Incluir os modulos
    const withModules = await prisma.project.findUnique({
      where: { id },
      include: { modules: true, members: { include: { user: { select: { nome: true, email: true } } } } }
    });

    // O papel de quem pediu: a tela usa para abrir o projeto só para leitura quando não pode editar.
    return withModules ? { ...withModules, meu_papel: role } : withModules;
  });

  app.put('/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const data = updateProjectSchema.parse(request.body);

    const { hasAccess } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão para editar' } });

    return prisma.project.update({
      where: { id },
      data
    });
  });

  app.delete('/:id', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'OWNER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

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

    // As notas dos mentores só entram pela rota da incubação; quem edita o projeto não pode alterá-las.
    if (modulo === MODULO_INCUBACAO) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'As notas dos mentores não podem ser editadas por aqui.' } });
    }

    const { hasAccess } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão para editar' } });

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
  app.post('/:id/modules/swap/tows', async (request, reply) => {
    // Mock the AI TOWS generation
    return {
      estrategias: {
        fo: "Estratégia FO gerada pela IA: Aproveitar força interna para capturar oportunidade.",
        fa: "Estratégia FA gerada pela IA: Usar força para mitigar ameaça.",
        do: "Estratégia DO gerada pela IA: Corrigir fraqueza para aproveitar oportunidade.",
        da: "Estratégia DA gerada pela IA: Minimizar fraqueza e evitar ameaça."
      }
    };
  });

  app.post('/:id/modules/canvas/sintese', async (request, reply) => {
    // Mock the AI Model Synthesis
    return {
      sintese: "O modelo de negócio proposto foca em resolver a dor X do segmento Y através de uma oferta inovadora Z, utilizando recursos-chave R com uma estrutura de custos enxuta e margens consistentes. Essa é uma síntese gerada por IA (Mock) baseada nos módulos anteriores."
    };
  });
  app.post('/:id/modules/pn_sumario/generate', async (request, reply) => {
    // Mock the AI PN Summary generation
    return {
      sumario: "Este é um sumário executivo gerado automaticamente pela IA (Mock) com base nos módulos do Plano de Negócios e G-Canvas preenchidos."
    };
  });

  app.post('/:id/modules/pn_risco/identify', async (request, reply) => {
    // Mock the AI PN Risks identification
    return {
      riscos: [
        { risco: "Mudança regulatória não prevista", g: 5, u: 3, t: 4 },
        { risco: "Entrada de concorrente internacional", g: 4, u: 4, t: 3 },
        { risco: "Falha na cadeia de suprimentos", g: 5, u: 2, t: 3 }
      ]
    };
  });

  app.get('/:id/financial-summary', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
    
    const moduleData = await prisma.moduleData.findFirst({
      where: { project_id: id, modulo: 'pn_financeiro' }
    });

    return {
      success: true,
      data: moduleData?.campos || {}
    };
  });

  app.post('/:id/pmf/evaluate', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const pmfMetrics = request.body;

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    // Include modules to use evaluatePmf
    const projectWithModules = await prisma.project.findUnique({
      where: { id },
      include: { modules: true }
    });
    if (!projectWithModules) return reply.status(404).send();

    const result = await evaluatePmf(projectWithModules as any, pmfMetrics);
    return result;
  });

  app.post('/:id/diagnostics', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const projectWithModules = await prisma.project.findUnique({
      where: { id },
      include: { modules: true }
    });
    if (!projectWithModules) return reply.status(404).send();

    const result = await runDiagnostics(projectWithModules as any);
    return result;
  });

  app.get('/:id/pitch', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const pitches = await prisma.pitch.findMany({
      where: { project_id: id },
      orderBy: { created_at: 'desc' }
    });

    return pitches;
  });

  app.post('/:id/pitch', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { formatId } = request.body as { formatId: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const projectWithModules = await prisma.project.findUnique({
      where: { id },
      include: { modules: true }
    });
    if (!projectWithModules) return reply.status(404).send();

    const formatMap: Record<string, string> = {
      'sequoia': 'SEQUOIA',
      'yc': 'YC',
      'airbnb': 'AIRBNB',
      'kawasaki': 'KAWASAKI',
      'a16z': 'A16Z',
      'esg': 'ESG'
    };
    const enumFmt = formatMap[formatId] as any || 'SEQUOIA';

    const conteudo = await generatePitch(projectWithModules as any, formatId);

    const pitch = await prisma.pitch.create({
      data: {
        project_id: id,
        formato: enumFmt,
        conteudo
      }
    });

    return pitch;
  });

  const aprofundarSchema = z.object({
    modulo: z.string().min(1).max(60),
    campo: z.string().min(1).max(60),
    rotulo: z.string().max(300).optional(),
    texto: z.string().max(LIMITE_TEXTO_CAMPO).optional(),
  });

  // Pergunta socrática da IA sobre o campo em foco. Limite por usuário para proteger a cota do Gemini.
  app.post('/:id/aprofundar', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const body = aprofundarSchema.parse(request.body);

    const { hasAccess } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const projeto = await prisma.project.findUnique({ where: { id }, include: { modules: true } });
    if (!projeto) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    return aprofundarCampo({
      nomeProjeto: projeto.nome,
      modulo: body.modulo,
      campo: body.campo,
      rotulo: body.rotulo ?? '',
      texto: body.texto ?? '',
      contexto: montarContexto(projeto.modules, body.modulo),
    });
  });

  app.post('/:id/market-research', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { setor, mercadoAlvo } = request.body as { setor: string; mercadoAlvo: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const result = await runMarketResearch(setor, mercadoAlvo, project);
    
    const marketResearch = await prisma.marketResearch.create({
      data: {
        project_id: id,
        dados: result,
        fontes: result.fontes || []
      }
    });

    return marketResearch;
  });

  app.get('/:id/market-research', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const list = await prisma.marketResearch.findMany({
      where: { project_id: id },
      orderBy: { created_at: 'desc' }
    });
    return list;
  });

  app.get('/:id/investor-matching', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    // Incluir módulos
    const projectWithModules = await prisma.project.findUnique({
      where: { id },
      include: { modules: true }
    });
    if (!projectWithModules) return reply.status(404).send();

    // Fetch financial module to get needed investment ticket
    const financeiro = projectWithModules.modules.find(m => m.modulo === 'pn_financeiro');
    let ticketNumber = 0;
    if (financeiro && (financeiro.campos as any)?.investimentoInicial) {
      ticketNumber = Number((financeiro.campos as any).investimentoInicial) || 0;
    }

    const { investors } = await import('../data/investors');
    const matched = investors.map(inv => {
      let score = 0;
      const matches = {
        estagio: false,
        setor: false,
        ticket: false,
        regiao: false
      };

      // Estágio (+40)
      if (inv.estagios.some(e => e.toLowerCase() === project.estagio.toLowerCase())) {
        score += 40;
        matches.estagio = true;
      }

      // Setor (+30)
      if (inv.setoresFoco.includes('agnóstico') || inv.setoresFoco.some(s => s.toLowerCase() === project.setor.toLowerCase())) {
        score += 30;
        matches.setor = true;
      }

      // Ticket (+20)
      if (ticketNumber === 0 || (ticketNumber >= inv.ticketMin && ticketNumber <= inv.ticketMax) || (ticketNumber >= inv.ticketMin && inv.ticketMax === 0)) {
        score += 20;
        matches.ticket = true;
      }

      // Região (+10)
      // Assuming project is in Brazil by default if org doesn't specify
      if (inv.regiaoFoco.includes('Brasil')) {
        score += 10;
        matches.regiao = true;
      }

      return {
        ...inv,
        score,
        matches
      };
    });

    matched.sort((a, b) => b.score - a.score);
    return matched;
  });

  // --- TEAM ROUTES ---
  app.get('/:id/team', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, role } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const brutos = await prisma.projectMember.findMany({
      where: { project_id: id },
      include: { user: { select: { id: true, nome: true, email: true, avatar_url: true } } }
    });
    
    // Also include the owner
    const project = await prisma.project.findUnique({
      where: { id },
      include: { user: { select: { id: true, nome: true, email: true, avatar_url: true } } }
    });
    
    // O link de convite só aparece para o dono e só enquanto o convite não foi aceito.
    const members = brutos.map((m) => ({
      ...m,
      convite_token: role === 'OWNER' && !m.aceito_em ? tokenConvite(m.id, env.JWT_ACCESS_SECRET) : undefined,
    }));

    return {
      owner: project?.user,
      members,
      meu_papel: role
    };
  });

  app.post('/:id/team', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { email, papel } = conviteSchema.parse(request.body);

    const { hasAccess } = await checkProjectAccess(id, userId, 'OWNER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    // Um convite pendente por e-mail. A pessoa só ganha acesso ao abrir o link e aceitar,
    // já logada; o e-mail aqui serve para o dono saber para quem mandou.
    const repetido = await prisma.projectMember.findFirst({ where: { project_id: id, email } });
    if (repetido) {
      return reply.status(409).send({ error: { code: 'CONVITE_REPETIDO', message: 'Já existe um convite ou acesso para este e-mail neste projeto.' } });
    }

    const member = await prisma.projectMember.create({
      data: {
        project_id: id,
        email,
        papel,
        user_id: null
      }
    });

    await prisma.projectActivity.create({
      data: {
        project_id: id,
        autor_id: userId,
        tipo: 'TEAM_INVITE',
        descricao: `Convidou ${email} como ${NOME_PAPEL[papel]}`
      }
    });

    return { ...member, convite_token: tokenConvite(member.id, env.JWT_ACCESS_SECRET) };
  });

  app.delete('/:id/team/:memberId', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id, memberId } = request.params as { id: string, memberId: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'OWNER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const removido = await prisma.projectMember.deleteMany({
      where: { id: memberId, project_id: id }
    });
    if (removido.count === 0) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Membro não encontrado' } });

    await prisma.projectActivity.create({
      data: {
        project_id: id,
        autor_id: userId,
        tipo: 'TEAM_REMOVE',
        descricao: `Removeu membro da equipe`
      }
    });

    return { success: true };
  });

  // --- COMMENTS ROUTES ---
  app.get('/:id/comments', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const comments = await prisma.projectComment.findMany({
      where: { project_id: id },
      include: { autor: { select: { id: true, nome: true, avatar_url: true } } },
      orderBy: { created_at: 'desc' }
    });
    return comments;
  });

  app.post('/:id/comments', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };
    const { modulo, campo, texto } = request.body as { modulo: string, campo?: string, texto: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER'); // Viewers can comment
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const comment = await prisma.projectComment.create({
      data: {
        project_id: id,
        modulo,
        campo,
        texto,
        autor_id: userId
      },
      include: { autor: { select: { id: true, nome: true, avatar_url: true } } }
    });

    await prisma.projectActivity.create({
      data: {
        project_id: id,
        autor_id: userId,
        tipo: 'COMMENT_ADD',
        descricao: `Adicionou um comentário em ${modulo}`
      }
    });

    return comment;
  });

  app.put('/:id/comments/:commentId/resolve', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id, commentId } = request.params as { id: string, commentId: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'EDITOR');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const comment = await prisma.projectComment.update({
      where: { id: commentId },
      data: {
        resolvido: true,
        resolvido_por: userId
      }
    });

    return comment;
  });

  // --- ACTIVITY ROUTES ---
  app.get('/:id/activity', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess) return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });

    const activities = await prisma.projectActivity.findMany({
      where: { project_id: id },
      include: { autor: { select: { id: true, nome: true, avatar_url: true } } },
      orderBy: { created_at: 'desc' },
      take: 50
    });
    return activities;
  });

}
