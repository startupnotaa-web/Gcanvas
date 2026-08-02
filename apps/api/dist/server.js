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
const oauth2_1 = __importDefault(require("@fastify/oauth2"));
const zod_1 = require("zod");
const env_1 = require("./config/env");
const logger_1 = require("./lib/logger");
const prisma_1 = require("./lib/prisma");
const redis_1 = require("./lib/redis");
const auth_1 = require("./routes/auth");
const projects_1 = require("./routes/projects");
const trails_1 = require("./routes/trails");
const settings_1 = require("./routes/settings");
const exportRoutes_1 = require("./routes/exportRoutes");
const pitch_1 = require("./routes/pitch");
const app = (0, fastify_1.default)({ logger: logger_1.logger });
const allowedOrigins = env_1.env.ALLOWED_ORIGINS
    ? env_1.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:3000', 'https://gcanvas.app', 'https://www.gcanvas.app'];
app.register(cors_1.default, {
    origin: allowedOrigins,
    credentials: true,
});
app.register(helmet_1.default);
app.register(rate_limit_1.default, {
    max: 100,
    timeWindow: '1 minute'
});
app.register(jwt_1.default, {
    secret: env_1.env.JWT_ACCESS_SECRET
});
app.register(cookie_1.default, {
    secret: env_1.env.COOKIE_SECRET,
    parseOptions: {
        secure: env_1.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
});
app.register(oauth2_1.default, {
    name: 'googleOAuth2',
    credentials: {
        client: {
            id: env_1.env.GOOGLE_CLIENT_ID || '',
            secret: env_1.env.GOOGLE_CLIENT_SECRET || ''
        },
        auth: oauth2_1.default.GOOGLE_CONFIGURATION
    },
    startRedirectPath: '/api/auth/oauth/google',
    callbackUri: env_1.env.GOOGLE_CALLBACK_URL || 'http://localhost:3333/api/auth/oauth/google/callback',
    scope: ['openid', 'email', 'profile'],
});
app.register(auth_1.authRoutes, { prefix: '/api/auth' });
app.register(projects_1.projectRoutes, { prefix: '/api/projects' });
app.register(exportRoutes_1.exportRoutes, { prefix: '/api/projects' });
app.register(trails_1.trailRoutes, { prefix: '/api/trails' });
app.register(pitch_1.pitchRoutes, { prefix: '/api/pitch' });
app.register(settings_1.settingsRoutes, { prefix: '/api/settings' });
app.get('/health', async (request, reply) => {
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        await redis_1.redis.ping();
        return reply.status(200).send({ status: 'ok', db: 'up', redis: 'up' });
    }
    catch (error) {
        return reply.status(503).send({ status: 'error', db: 'down', redis: 'down', error: error.message });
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
    if (env_1.env.NODE_ENV === 'production') {
        return reply.status(500).send({
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Erro interno do servidor'
            }
        });
    }
    else {
        return reply.status(500).send({
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Erro interno do servidor',
                stack: error.stack
            }
        });
    }
});
const start = async () => {
    try {
        await app.listen({ port: env_1.env.PORT, host: '0.0.0.0' });
        logger_1.logger.info(`Server rodando na porta ${env_1.env.PORT}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
start();
