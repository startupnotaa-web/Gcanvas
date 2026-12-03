import Fastify from 'fastify';
import { settingsRoutes } from '../../apps/api/src/routes/settings';
import { prisma } from '../../apps/api/src/lib/prisma';
import fastifyJwt from '@fastify/jwt';

const app = Fastify();
app.register(fastifyJwt, { secret: 'super_segura' });

// mock request.user
app.addHook('onRequest', async (req) => {
  const user = await prisma.user.findFirst();
  (req as any).user = { sub: user?.id };
});

app.register(settingsRoutes, { prefix: '/settings' });

app.listen({ port: 3334 }, async (err, address) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('Listening on', address);
  
  try {
    const axios = require('axios');
    const res = await axios.put('http://localhost:3334/settings/perfil', { nome: 'New' });
    console.log("Success:", res.status);
  } catch (err: any) {
    console.log("Error:", err.message);
  }
  app.close();
});
