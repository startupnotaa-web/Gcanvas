import 'dotenv/config';
import { PrismaClient, UserPerfil, OrgTipo } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed...');

  const hashedPassword = await bcrypt.hash('123456', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@gcanvas.app' },
    update: {},
    create: {
      email: 'demo@gcanvas.app',
      nome: 'Empreendedor Demo',
      senha: hashedPassword,
      perfil: UserPerfil.EMPREENDEDOR,
      projects: {
        create: {
          nome: 'Startup Exemplo',
          setor: 'SaaS',
          estagio: 'Ideação',
          objetivo: 'Captar investimento semente',
          modules: {
            create: {
              modulo: 'ideacao',
              campos: { problema: 'Falta de gestão eficiente', solucao: 'Software integrado' },
              pct_completo: 25
            }
          }
        }
      }
    }
  });

  console.log(`Usuário demo criado/verificado: ${user.email} (senha: 123456)`);
  console.log('Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
