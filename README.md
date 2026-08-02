# G-Canvas

Plataforma web de desenvolvimento de startups — da ideação à captação. 
Do canvas à captação.

## Requisitos

- Node.js 20+
- Docker e Docker Compose

## Inicialização Rápida

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure as variáveis de ambiente:
   ```bash
   cp .env.example .env
   # Adicione o .env também na pasta apps/api
   ```

3. Inicie os serviços de banco de dados e cache:
   ```bash
   docker-compose up -d
   ```

4. Execute as migrações do banco e o seed inicial:
   ```bash
   # (Requer que as dependências estejam instaladas e o db rodando)
   cd apps/api
   npx prisma generate
   npx prisma migrate dev --name init
   npm run seed
   ```

5. Inicie a aplicação (API + Web):
   ```bash
   cd ../..
   npm run dev
   ```

A API estará rodando em `http://localhost:3333` e a aplicação web em `http://localhost:5173`.
# Gcanvas
