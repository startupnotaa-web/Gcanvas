"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const helmet_1 = __importDefault(require("@fastify/helmet"));
const rate_limit_1 = __importDefault(require("@fastify/rate-limit"));
const jwt_1 = __importDefault(require("@fastify/jwt"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const zod_1 = require("zod");
const logger_1 = require("./lib/logger");
const prisma_1 = require("./lib/prisma");
const redis_1 = require("./lib/redis");
const auth_1 = require("./routes/auth");
const projects_1 = require("./routes/projects");
const app = (0, fastify_1.default)({ logger: logger_1.logger });
app.register(cors_1.default, {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
});
app.register(helmet_1.default);
app.register(rate_limit_1.default, {
    max: 100,
    timeWindow: '1 minute'
});
app.register(jwt_1.default, {
    secret: process.env.JWT_SECRET || 'sua_chave_secreta_super_segura_aqui'
});
app.register(cookie_1.default);
app.register(auth_1.authRoutes, { prefix: '/api/auth' });
app.register(projects_1.projectRoutes, { prefix: '/api/projects' });
app.get('/health', async () => {
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        await redis_1.redis.ping();
        return { status: 'ok', db: 'up', redis: 'up' };
    }
    catch (error) {
        return { status: 'error', db: 'down', redis: 'down' };
    }
});
app.setErrorHandler((error, request, reply) => {
    if (error instanceof zod_1.ZodError) {
        return reply.status(400).send({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Erro de validação nos dados enviados',
                details: error.errors
            }
        });
    }
    if (error.statusCode === 429) {
        return reply.status(429).send({
            error: {
                code: 'RATE_LIMIT',
                message: 'Muitas requisições, tente novamente mais tarde'
            }
        });
    }
    logger_1.logger.error(error);
    return reply.status(500).send({
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Erro interno do servidor'
        }
    });
});
const start = async () => {
    try {
        const port = Number(process.env.PORT) || 3333;
        await app.listen({ port, host: '0.0.0.0' });
        logger_1.logger.info(`Server rodando na porta ${port}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
start();
