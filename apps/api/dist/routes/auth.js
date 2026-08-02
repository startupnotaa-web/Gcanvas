"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = authRoutes;
const prisma_1 = require("../lib/prisma");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const redis_1 = require("../lib/redis");
const shared_1 = require("@gcanvas/shared");
async function authRoutes(app) {
    app.post('/register', async (request, reply) => {
        const { nome, email, senha, perfil } = shared_1.registerSchema.parse(request.body);
        const exists = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (exists) {
            return reply.status(400).send({ error: { code: 'USER_EXISTS', message: 'E-mail já cadastrado' } });
        }
        const hashedPassword = await bcryptjs_1.default.hash(senha, 12);
        const user = await prisma_1.prisma.user.create({
            data: {
                nome,
                email,
                senha: hashedPassword,
                perfil,
            },
        });
        const accessToken = app.jwt.sign({ sub: user.id }, { expiresIn: '15m' });
        const refreshToken = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' });
        await redis_1.redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);
        return { accessToken, refreshToken, user: { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil } };
    });
    app.post('/login', async (request, reply) => {
        const { email, senha } = shared_1.loginSchema.parse(request.body);
        const user = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (!user || !user.senha || user.deleted_at) {
            return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Credenciais inválidas' } });
        }
        const valid = await bcryptjs_1.default.compare(senha, user.senha);
        if (!valid) {
            return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Credenciais inválidas' } });
        }
        const accessToken = app.jwt.sign({ sub: user.id }, { expiresIn: '15m' });
        const refreshToken = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' });
        await redis_1.redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);
        return { accessToken, refreshToken, user: { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil } };
    });
    app.post('/refresh', async (request, reply) => {
        const { refreshToken } = shared_1.refreshSchema.parse(request.body);
        try {
            const decoded = app.jwt.verify(refreshToken);
            const storedToken = await redis_1.redis.get(`refresh:${decoded.sub}`);
            if (storedToken !== refreshToken) {
                throw new Error('Token inválido ou expirado');
            }
            const newAccessToken = app.jwt.sign({ sub: decoded.sub }, { expiresIn: '15m' });
            const newRefreshToken = app.jwt.sign({ sub: decoded.sub }, { expiresIn: '7d' });
            await redis_1.redis.set(`refresh:${decoded.sub}`, newRefreshToken, 'EX', 7 * 24 * 60 * 60);
            return { accessToken: newAccessToken, refreshToken: newRefreshToken };
        }
        catch (err) {
            return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Refresh token inválido' } });
        }
    });
    app.post('/logout', async (request, reply) => {
        try {
            await request.jwtVerify();
            const userId = request.user.sub;
            await redis_1.redis.del(`refresh:${userId}`);
            return { success: true };
        }
        catch (err) {
            return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
        }
    });
    app.get('/me', async (request, reply) => {
        try {
            await request.jwtVerify();
            const userId = request.user.sub;
            const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
            if (!user || user.deleted_at)
                throw new Error('Usuário não encontrado');
            return { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil, onboarding_ok: user.onboarding_ok };
        }
        catch (err) {
            return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
        }
    });
    // Outras rotas como google oauth e reset password ficam como placeholder para futura implementação
    app.post('/forgot-password', async (request, reply) => {
        return { success: true, message: 'Se o e-mail existir, um link será enviado.' };
    });
    app.post('/reset-password', async (request, reply) => {
        return { success: true };
    });
    app.get('/oauth/google/callback', async (request, reply) => {
        try {
            const { token } = await app.googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request);
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                headers: { Authorization: `Bearer ${token.access_token}` },
            });
            const userInfo = await userInfoResponse.json();
            if (!userInfo.email) {
                return reply.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
            }
            let oauthAccount = await prisma_1.prisma.oAuthAccount.findUnique({
                where: { provider_provider_user_id: { provider: 'google', provider_user_id: userInfo.id } },
                include: { user: true }
            });
            let user;
            if (oauthAccount) {
                user = oauthAccount.user;
            }
            else {
                user = await prisma_1.prisma.user.findUnique({ where: { email: userInfo.email } });
                if (user) {
                    await prisma_1.prisma.oAuthAccount.create({
                        data: {
                            user_id: user.id,
                            provider: 'google',
                            provider_user_id: userInfo.id,
                            access_token: token.access_token,
                            refresh_token: token.refresh_token
                        }
                    });
                }
                else {
                    user = await prisma_1.prisma.user.create({
                        data: {
                            email: userInfo.email,
                            nome: userInfo.name || 'User',
                            perfil: 'ESTUDANTE',
                            email_verified: true,
                            onboarding_ok: false,
                            oauth_accounts: {
                                create: {
                                    provider: 'google',
                                    provider_user_id: userInfo.id,
                                    access_token: token.access_token,
                                    refresh_token: token.refresh_token
                                }
                            }
                        }
                    });
                }
            }
            const accessToken = app.jwt.sign({ sub: user.id }, { expiresIn: '15m' });
            const refreshToken = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' });
            await redis_1.redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);
            const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?token=${accessToken}&refreshToken=${refreshToken}`;
            return reply.redirect(redirectUrl);
        }
        catch (err) {
            console.error(err);
            return reply.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`);
        }
    });
}
