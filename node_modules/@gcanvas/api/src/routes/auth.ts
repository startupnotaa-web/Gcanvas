import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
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

      return { id: user.id, email: user.email, nome: user.nome, perfil: user.perfil };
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

  app.get('/oauth/google', async (request, reply) => {
    return reply.status(501).send({ error: { code: 'NOT_IMPLEMENTED', message: 'OAuth em desenvolvimento' } });
  });

  app.get('/oauth/google/callback', async (request, reply) => {
    return reply.status(501).send({ error: { code: 'NOT_IMPLEMENTED', message: 'OAuth em desenvolvimento' } });
  });
}
