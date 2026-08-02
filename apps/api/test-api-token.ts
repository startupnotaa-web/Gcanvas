import { PrismaClient } from '@prisma/client';
import fastifyJwt from '@fastify/jwt';
import axios from 'axios';

async function run() {
  const prisma = new PrismaClient();
  const user = await prisma.user.findFirst();
  if (!user) return console.log("No user");

  const project = await prisma.project.findFirst({ where: { user_id: user.id } });
  if (!project) return console.log("No project");

  // generate token exactly like the backend
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ sub: user.id, perfil: user.perfil }, 'sua_chave_secreta_super_segura_aqui', { expiresIn: '7d' });

  try {
    const data = { campos: { ofertaValor: "test via api jwt" }, pct_completo: 50 };
    const resPut = await axios.put(`http://localhost:3333/api/projects/${project.id}/modules/ideacao`, data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success:", resPut.data);
  } catch (err: any) {
    console.error("API Error:", JSON.stringify(err.response?.data || err.message, null, 2));
  }
}
run();
