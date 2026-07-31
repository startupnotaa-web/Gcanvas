"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectRoutes = projectRoutes;
const prisma_1 = require("../lib/prisma");
const shared_1 = require("@gcanvas/shared");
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
        return prisma_1.prisma.project.findMany({
            where: { user_id: userId, deleted_at: null },
            orderBy: { updated_at: 'desc' }
        });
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
        const project = await prisma_1.prisma.project.findFirst({
            where: { id, user_id: userId, deleted_at: null },
            include: { modules: true }
        });
        if (!project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        return project;
    });
    app.put('/:id', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const data = shared_1.updateProjectSchema.parse(request.body);
        const project = await prisma_1.prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
        if (!project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
        return prisma_1.prisma.project.update({
            where: { id },
            data
        });
    });
    app.delete('/:id', async (request, reply) => {
        const userId = request.user.sub;
        const { id } = request.params;
        const project = await prisma_1.prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
        if (!project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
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
        const project = await prisma_1.prisma.project.findFirst({ where: { id, user_id: userId, deleted_at: null } });
        if (!project)
            return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });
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
}
