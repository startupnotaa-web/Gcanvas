"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectRoutes = projectRoutes;
const prisma_1 = require("../lib/prisma");
const shared_1 = require("@gcanvas/shared");
const ai_1 = require("../services/ai");
const projectAccess_1 = require("../lib/projectAccess");
async function projectRoutes(app) {
    app.addHook('onRequest', async (request, reply) => {
        try {
            await request.jwtVerify();
        }
        catch (err) {
            reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
        }
    });
    app.get('/', async (request) => {
        const userId = request.user.sub;
        const query = request.query;
        const where = {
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
        let orderBy = { updated_at: 'desc' };
        if (query.sort === 'alfabetica') {
            orderBy = { nome: 'asc' };
        }
        const projects = await prisma_1.prisma.project.findMany({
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
        const userId = request.user.sub;
        const data = shared_1.createProjectSchema.parse(request.body);
        return prisma_1.prisma.project.create({
            data: { ...data, user_id: userId }
        });
    });
    app.get('/:id', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        // Incluir os modulos
        const withModules = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { modules: true, members: { include: { user: { select: { nome: true, email: true } } } } }
        });
        return withModules;
    });
    app.put('/:id', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const data = shared_1.updateProjectSchema.parse(request.body);
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão para editar' } });
        return prisma_1.prisma.project.update({
            where: { id },
            data
        });
    });
    app.delete('/:id', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'OWNER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        await prisma_1.prisma.project.update({
            where: { id },
            data: { deleted_at: new Date() }
        });
        return { success: true };
    });
    app.put('/:id/modules/:modulo', async (request, reply) => {
        const userId = request.user.sub;
        const { id, modulo } = request.params;
        const data = shared_1.updateModuleDataSchema.parse(request.body);
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão para editar' } });
        const moduleData = await prisma_1.prisma.moduleData.upsert({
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
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const moduleData = await prisma_1.prisma.moduleData.findFirst({
            where: { project_id: id, modulo: 'pn_financeiro' }
        });
        return {
            success: true,
            data: moduleData?.campos || {}
        };
    });
    app.post('/:id/pmf/evaluate', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const pmfMetrics = request.body;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        // Include modules to use evaluatePmf
        const projectWithModules = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { modules: true }
        });
        if (!projectWithModules)
            return reply.status(404).send();
        const result = await (0, ai_1.evaluatePmf)(projectWithModules, pmfMetrics);
        return result;
    });
    app.post('/:id/diagnostics', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        const projectWithModules = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { modules: true }
        });
        if (!projectWithModules)
            return reply.status(404).send();
        const result = await (0, ai_1.runDiagnostics)(projectWithModules);
        return result;
    });
    app.get('/:id/pitch', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        const pitches = await prisma_1.prisma.pitch.findMany({
            where: { project_id: id },
            orderBy: { created_at: 'desc' }
        });
        return pitches;
    });
    app.post('/:id/pitch', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { formatId } = request.body;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        const projectWithModules = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { modules: true }
        });
        if (!projectWithModules)
            return reply.status(404).send();
        const formatMap = {
            'sequoia': 'SEQUOIA',
            'yc': 'YC',
            'airbnb': 'AIRBNB',
            'kawasaki': 'KAWASAKI',
            'a16z': 'A16Z',
            'esg': 'ESG'
        };
        const enumFmt = formatMap[formatId] || 'SEQUOIA';
        const conteudo = await (0, ai_1.generatePitch)(projectWithModules, formatId);
        const pitch = await prisma_1.prisma.pitch.create({
            data: {
                project_id: id,
                formato: enumFmt,
                conteudo
            }
        });
        return pitch;
    });
    app.post('/:id/market-research', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { setor, mercadoAlvo } = request.body;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        const result = await (0, ai_1.runMarketResearch)(setor, mercadoAlvo, project);
        const marketResearch = await prisma_1.prisma.marketResearch.create({
            data: {
                project_id: id,
                dados: result,
                fontes: result.fontes || []
            }
        });
        return marketResearch;
    });
    app.get('/:id/market-research', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        const list = await prisma_1.prisma.marketResearch.findMany({
            where: { project_id: id },
            orderBy: { created_at: 'desc' }
        });
        return list;
    });
    app.get('/:id/investor-matching', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess, project } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess || !project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        // Incluir módulos
        const projectWithModules = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { modules: true }
        });
        if (!projectWithModules)
            return reply.status(404).send();
        // Fetch financial module to get needed investment ticket
        const financeiro = projectWithModules.modules.find(m => m.modulo === 'pn_financeiro');
        let ticketNumber = 0;
        if (financeiro && financeiro.campos?.investimentoInicial) {
            ticketNumber = Number(financeiro.campos.investimentoInicial) || 0;
        }
        const { investors } = await Promise.resolve().then(() => __importStar(require('../data/investors')));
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
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const members = await prisma_1.prisma.projectMember.findMany({
            where: { project_id: id },
            include: { user: { select: { id: true, nome: true, email: true, avatar_url: true } } }
        });
        // Also include the owner
        const project = await prisma_1.prisma.project.findUnique({
            where: { id },
            include: { user: { select: { id: true, nome: true, email: true, avatar_url: true } } }
        });
        return {
            owner: project?.user,
            members
        };
    });
    app.post('/:id/team', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { email, papel } = request.body;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'OWNER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        // Find if user exists
        const user = await prisma_1.prisma.user.findUnique({ where: { email } });
        const member = await prisma_1.prisma.projectMember.create({
            data: {
                project_id: id,
                email,
                papel,
                user_id: user ? user.id : null
            }
        });
        await prisma_1.prisma.projectActivity.create({
            data: {
                project_id: id,
                autor_id: userId,
                tipo: 'TEAM_INVITE',
                descricao: `Convidou ${email} como ${papel}`
            }
        });
        return member;
    });
    app.delete('/:id/team/:memberId', async (request, reply) => {
        const userId = request.user.sub;
        const { id, memberId } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'OWNER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        await prisma_1.prisma.projectMember.delete({
            where: { id: memberId }
        });
        await prisma_1.prisma.projectActivity.create({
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
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const comments = await prisma_1.prisma.projectComment.findMany({
            where: { project_id: id },
            include: { autor: { select: { id: true, nome: true, avatar_url: true } } },
            orderBy: { created_at: 'desc' }
        });
        return comments;
    });
    app.post('/:id/comments', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const { modulo, campo, texto } = request.body;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER'); // Viewers can comment
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const comment = await prisma_1.prisma.projectComment.create({
            data: {
                project_id: id,
                modulo,
                campo,
                texto,
                autor_id: userId
            },
            include: { autor: { select: { id: true, nome: true, avatar_url: true } } }
        });
        await prisma_1.prisma.projectActivity.create({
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
        const userId = request.user.sub;
        const { id, commentId } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'EDITOR');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const comment = await prisma_1.prisma.projectComment.update({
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
        const userId = request.user.sub;
        const { id } = request.params;
        const { hasAccess } = await (0, projectAccess_1.checkProjectAccess)(id, userId, 'VIEWER');
        if (!hasAccess)
            return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sem permissão' } });
        const activities = await prisma_1.prisma.projectActivity.findMany({
            where: { project_id: id },
            include: { autor: { select: { id: true, nome: true, avatar_url: true } } },
            orderBy: { created_at: 'desc' },
            take: 50
        });
        return activities;
    });
}
