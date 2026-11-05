import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { redis } from '../lib/redis';
import { loginSchema, registerSchema, refreshSchema } from '@gcanvas/shared';

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (request, reply) => {
    const { nome, email, senha, perfil } = registerSchema.parse(request.body);

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return reply.status(400).send({ error: { code: 'USER_EXISTS', message: 'E-mail já cadastrado' } });
    }

    const hashedPassword = await bcrypt.hash(senha, 12);

    const user = await prisma.user.create({
      data: {
        nome,
        email,
        senha: hashedPassword,
        perfil,
      },
    });

    const accessToken = app.jwt.sign({ sub: user.id }, { expiresIn: '15m' });
    const refreshToken = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' });

    await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

    return { accessToken, refreshToken, user: { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil } };
  });

  app.post('/login', async (request, reply) => {
    const { email, senha } = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.senha || user.deleted_at) {
      return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Credenciais inválidas' } });
    }

    const valid = await bcrypt.compare(senha, user.senha);
    if (!valid) {
      return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Credenciais inválidas' } });
    }

    const accessToken = app.jwt.sign({ sub: user.id }, { expiresIn: '15m' });
    const refreshToken = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' });

    await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

    return { accessToken, refreshToken, user: { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil } };
  });

  app.post('/refresh', async (request, reply) => {
    const { refreshToken } = refreshSchema.parse(request.body);

    try {
      const decoded = app.jwt.verify<{ sub: string }>(refreshToken);
      const storedToken = await redis.get(`refresh:${decoded.sub}`);

      if (storedToken !== refreshToken) {
        throw new Error('Token inválido ou expirado');
      }

      const newAccessToken = app.jwt.sign({ sub: decoded.sub }, { expiresIn: '15m' });
      const newRefreshToken = app.jwt.sign({ sub: decoded.sub }, { expiresIn: '7d' });

      await redis.set(`refresh:${decoded.sub}`, newRefreshToken, 'EX', 7 * 24 * 60 * 60);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (err) {
      return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Refresh token inválido' } });
    }
  });

  app.post('/logout', async (request, reply) => {
    try {
      await request.jwtVerify();
      const userId = (request.user as any).sub;
      await redis.del(`refresh:${userId}`);
      return { success: true };
    } catch (err) {
      return reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.get('/me', async (request, reply) => {
    try {
      await request.jwtVerify();
      const userId = (request.user as any).sub;
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user || user.deleted_at) throw new Error('Usuário não encontrado');

      return { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil, onboarding_ok: user.onboarding_ok };
    } catch (err) {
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

  // Troca o código de uso único (emitido no callback do OAuth) pelos tokens.
  app.post('/oauth/exchange', async (request, reply) => {
    const { code } = (request.body ?? {}) as { code?: string };
    if (!code || !/^[a-f0-9]{64}$/.test(code)) {
      return reply.status(400).send({ error: { code: 'INVALID_CODE', message: 'Código inválido' } });
    }
    const raw = await redis.getdel(`oauthcode:${code}`);
    if (!raw) {
      return reply.status(401).send({ error: { code: 'CODE_EXPIRED', message: 'Código expirado ou já utilizado' } });
    }
    return reply.send(JSON.parse(raw));
  });

  app.get('/oauth/google/callback', async (request, reply) => {
    try {
      const { token } = await (app as any).googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request);
      
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${token.access_token}` },
      });
      const userInfo = await userInfoResponse.json();
      
      if (!userInfo.email) {
        return reply.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed_no_email`);
      }

      let oauthAccount = await prisma.oAuthAccount.findUnique({
        where: { provider_provider_user_id: { provider: 'google', provider_user_id: userInfo.id } },
        include: { user: true }
      });

      let user;

      if (oauthAccount) {
        user = oauthAccount.user;
      } else {
        user = await prisma.user.findUnique({ where: { email: userInfo.email } });
        if (user) {
          await prisma.oAuthAccount.create({
            data: {
              user_id: user.id,
              provider: 'google',
              provider_user_id: userInfo.id,
              access_token: token.access_token,
              refresh_token: token.refresh_token
            }
          });
        } else {
          user = await prisma.user.create({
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

      await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

      // Os tokens não vão na URL (ficariam no histórico e em logs). Guardamos num
      // código de uso único, válido por 60 s, e o frontend troca o código pelos tokens.
      const code = randomBytes(32).toString('hex');
      await redis.set(`oauthcode:${code}`, JSON.stringify({ accessToken, refreshToken }), 'EX', 60);

      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?code=${code}`;
      return reply.redirect(redirectUrl);
    } catch (err: any) {
      console.error('OAuth Callback Error:', err);
      const msg = err.message || 'unknown_error';
      return reply.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=${encodeURIComponent('oauth_failed: ' + msg)}`);
    }
  });
}
