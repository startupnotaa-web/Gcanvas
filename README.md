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

## Publicar a home e o painel

A home editável fica em `page/`. Para trabalhar nela, execute `node page/dev.mjs` na raiz e abra `http://localhost:5180`.

No projeto web da Vercel, use `apps/web` como diretório raiz e permita incluir os arquivos do monorepo fora desse diretório. Mantenha `VITE_API_URL` apontando para a origem HTTPS da API publicada, sem o sufixo `/api`.

Para gerar e testar o mesmo build localmente, execute na raiz:

```sh
npm run build -w @gcanvas/web
npm run preview -w @gcanvas/web
```

Abra a URL impressa pelo Vite. O build gera a home em `apps/web/dist/index.html` e entrega login, cadastro, documentos legais e painel pelo `app-shell.html`. Para testar o login com a API local pelo proxy da prévia, gere o build com `VITE_API_URL` vazia e mantenha a API rodando na porta 3333.
# Gcanvas
