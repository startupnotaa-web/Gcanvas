"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Iniciando seed...');
    const hashedPassword = await bcryptjs_1.default.hash('123456', 12);
    const user = await prisma.user.upsert({
        where: { email: 'demo@gcanvas.app' },
        update: {},
        create: {
            email: 'demo@gcanvas.app',
            nome: 'Empreendedor Demo',
            senha: hashedPassword,
            perfil: client_1.UserPerfil.EMPREENDEDOR,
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
