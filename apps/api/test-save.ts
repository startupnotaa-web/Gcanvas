import { PrismaClient } from '@prisma/client';
import axios from 'axios';

async function run() {
  const prisma = new PrismaClient();
  const user = await prisma.user.findFirst();
  if (!user) return console.log("no user");
  
  const project = await prisma.project.findFirst({ where: { user_id: user.id } });
  if (!project) return console.log("no project");

  // Since we need an auth token, we can just call Prisma directly and see if that's the issue
  try {
    const data = { campos: { ofertaValor: "test" }, pct_completo: 50 };
    const modulo = "ideacao";
    const id = project.id;
    const res = await prisma.moduleData.upsert({
      where: { project_id_modulo: { project_id: id, modulo } },
      update: { campos: data.campos, pct_completo: data.pct_completo },
      create: {
        project_id: id,
        modulo,
        campos: data.campos,
        pct_completo: data.pct_completo || 0
      }
    });
    console.log("Success Prisma:", res);
  } catch (err) {
    console.error("Prisma Error:", err);
  }
}
run();
