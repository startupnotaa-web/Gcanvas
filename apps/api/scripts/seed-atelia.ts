/**
 * Cria (ou atualiza) o projeto de exemplo AtelIA na conta de UM usuário que já existe.
 * Só entra o que o fundador informou no briefing; o resto fica vazio de propósito
 * (nada inventado). Não cria conta, não usa senha e não apaga nada.
 *
 * Uso (no terminal, com a URL do banco só na sua máquina):
 *   DATABASE_URL="..." SEED_EMAIL="seu-email" npx tsx apps/api/scripts/seed-atelia.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

const NOME = 'AtelIA';

type Campos = Record<string, string>;
/** Módulo e seus campos; o total é o número de campos da tela (para a porcentagem). */
const MODULOS: Array<{ modulo: string; total: number; campos: Campos }> = [
  {
    modulo: 'ideacao',
    total: 2,
    campos: {
      ofertaValor:
        'O AtelIA resolve a precificação incorreta e a desorganização financeira no trabalho manual. ' +
        'Ele combate o problema das horas de trabalho e das pequenas frações de material que as criadoras esquecem de cobrar.',
    },
  },
  {
    modulo: 'swot',
    total: 4,
    campos: {
      forcas:
        'A dor foi validada na prática, a partir da observação real e diária da rotina de trabalho de uma artesã. ' +
        'A solução também foi validada: o MVP saiu do papel, superou os desafios de infraestrutura e está no ar, em produção, em atelia.app.br.',
      ameacas:
        'Concorrentes indiretos mais comuns: planilhas de Excel e o caderninho de papel. ' +
        'Concorrentes diretos: apps de gestão de vendas genéricos, que ignoram a complexidade de produzir artesanato.',
    },
  },
  {
    modulo: 'gerenciais',
    total: 8,
    campos: {
      segmentacao: 'Mulheres artesãs que buscam profissionalizar sua arte.',
      fontesReceita:
        'Assinatura (SaaS) mensal ou anual, a um preço acessível para as usuárias. ' +
        'A receita é recorrente, e pode haver uma camada gratuita (freemium) como porta de entrada.',
    },
  },
];

async function main() {
  const email = process.env.SEED_EMAIL;
  if (!email) throw new Error('Defina SEED_EMAIL com o e-mail da conta que já existe.');

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Nenhuma conta com esse e-mail. Entre uma vez em gcanvas.app (Google) e rode de novo.');

  const existente = await prisma.project.findFirst({ where: { user_id: user.id, nome: NOME, deleted_at: null } });
  const projeto =
    existente ??
    (await prisma.project.create({
      data: {
        user_id: user.id,
        nome: NOME,
        setor: 'SaaS',
        estagio: 'Tracao',
        objetivo: 'Ajudar artesãs a precificar corretamente e organizar as finanças do trabalho manual.',
      },
    }));

  for (const m of MODULOS) {
    const preenchidos = Object.values(m.campos).filter((v) => v.trim()).length;
    const pct = Math.min(100, Math.round((preenchidos / m.total) * 100));
    await prisma.moduleData.upsert({
      where: { project_id_modulo: { project_id: projeto.id, modulo: m.modulo } },
      update: { campos: m.campos, pct_completo: pct },
      create: { project_id: projeto.id, modulo: m.modulo, campos: m.campos, pct_completo: pct },
    });
    console.log(`  ${m.modulo}: ${preenchidos}/${m.total} campos (${pct}%)`);
  }
  console.log(`${existente ? 'Atualizado' : 'Criado'}: projeto "${NOME}" (${projeto.id}).`);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
