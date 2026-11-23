import { FastifyInstance } from 'fastify';
import Fastify from 'fastify';
import { prisma } from '../../apps/api/src/lib/prisma';
import fastifyJwt from '@fastify/jwt';

const app = Fastify();
app.register(fastifyJwt, { secret: 'super_segura' });
app.addHook('onRequest', async (req) => {
  const user = await prisma.user.findFirst();
  (req as any).user = { sub: user?.id };
});
app.put('/perfil', async (request, reply) => {
    try {
      const { nome, telefone, cargo, avatar_url, social_links } = request.body as any;
      const user = await prisma.user.update({
        where: { id: (request.user as any).sub },
        data: {
          nome,
          telefone,
          cargo,
          avatar_url,
          social_links: {
            upsert: {
              create: social_links || {},
              update: social_links || {}
            }
          }
        }
      });
      return user;
    } catch (error: any) {
      console.error("THE EXACT ERROR IS:", error.message);
      return reply.status(500).send({ message: 'Erro ao atualizar perfil' });
    }
  });

app.listen({ port: 3335 }, async (err, address) => {
  if (err) { console.error(err); process.exit(1); }
  try {
    const axios = require('axios');
    const res = await axios.put('http://localhost:3335/perfil', { nome: 'New' });
    console.log("Success:", res.status);
  } catch (err: any) {
    console.log("Error:", err.message);
  }
  app.close();
});
