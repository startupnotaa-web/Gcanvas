# Diagnóstico técnico e de produto — gcanvas.app (Startup Lab · Hub Gênesis Ltda.)

- **Data da análise:** 02/11/2026
- **Repositório analisado:** `/Users/davi/Developer/gcanvas` (remote `startupnotaa-web/Gcanvas`, branch `main`, HEAD `4a658176` de 03/08/2026) **mais o working tree com 14 arquivos modificados e não commitados** (escolha confirmada com você).
- **Escopo:** somente leitura. Nenhum arquivo do projeto foi alterado; este relatório é o único arquivo criado. Builds e typechecks foram rodados com saída redirecionada para fora do repositório.
- **Convenção:** `arquivo:linha` é relativo à raiz do repo. "Confirmado" = visto no código ou reproduzido. "Hipótese" = plausível, mas depende de log/config de produção que não tenho.

---

## 1. Resumo executivo

O código compila (typecheck e build passam nos 3 pacotes, 0 erros), mas **o produto não está operacional hoje** e há um conjunto de bugs estruturais que continuariam depois de religar a infraestrutura.

1. **A API de produção está fora do ar.** `api.gcanvas.app` resolve para o Railway, mas responde `404 "Application not found"` com `x-railway-fallback: true` em qualquer rota (inclusive `/health`). O serviço foi removido, pausado, ou o domínio não está ligado a nenhum deploy. O frontend (`www.gcanvas.app`) está no ar e fala com uma API inexistente.
2. **Segredos reais estão no histórico do Git**, num repositório com remote no GitHub: `.env` e `apps/api/.env` foram commitados em 01–02/08 e "removidos" depois, mas continuam no histórico (chave Gemini, client secret do Google, URLs de banco e Redis). Precisam ser **rotacionados**, não só apagados.
3. **`schema.prisma` e `migrations/` estão desalinhados.** `ProjectMember`, `ProjectComment`, `ProjectActivity`, `MarketResearch`, o enum `ProjectRole`, `Project.o_que_fazemos` e `ModuleData.pendentes` não existem em nenhuma migration. `GET /api/projects/:id` consulta `ProjectMember` em toda chamada, então depende de o banco de produção ter sido sincronizado fora das migrations. É a causa mais provável do 500.

Também relevante: 2 falhas de autorização por IDOR (remover membro e resolver comentário de outros projetos), `/api/settings` sem autenticação (hoje sempre 500), refresh token aceito como access token, exportação via Puppeteer com HTML injetável, e cerca de metade das "IA" do produto são mocks ou chamam rotas que não existem.

---

## 2. Como o repositório está organizado (e o que não bate com a descrição)

| Item | Estado real |
|---|---|
| Estrutura | Turborepo: `apps/web` (Vite+React+TS), `apps/api` (Fastify 4 + Prisma 5), `packages/shared` (Zod + enums). Bate com o contexto informado. |
| `api.test.ts` | **Não existe** em nenhum lugar. Há 7 scripts manuais `apps/api/test-*.ts`, sem runner e sem script `test` em nenhum `package.json`. |
| IA | `@google/genai`, modelo fixo `gemini-3.5-flash` (`apps/api/src/services/ai.ts:8`). Não consegui confirmar que esse ID de modelo existe; veja a pergunta Q7. |
| Mentor IA | Existe `routes.mentor()` em `apps/web/src/lib/routes.ts:27`, mas **não há página, rota no `App.tsx` nem endpoint** no backend. |
| Identidade visual | Tokens corretos em `index.css` (preto/branco, gradiente `#ED1E5A→#9B2AA0`, Syne, IBM Plex Mono, `--chamfer-*`), mas o código ainda usa `border-radius` e variáveis inexistentes (seção 8). |
| Lixo na raiz | `Landing.html` (637 KB), `extracted_landing.html`, `LandingTemplate.tsx`, `react_converted.jsx`, 5 scripts `.py`, `landing_logic.js`. |
| Artefatos versionados | 75 arquivos de `dist/`, `.turbo/` e `node_modules/` continuam rastreados, apesar de o `.gitignore` atual os listar. |

**Comparação rápida com `~/Projects/gcanvas`:** é um snapshot antigo (um commit de 31/07, sem remote, sem OAuth). Nele `.env` e `node_modules/` estão **versionados**. Não analisei a fundo, conforme sua escolha. Se essa pasta for só resquício, sugiro apagá-la ou arquivá-la para não gerar confusão.

---

## 3. Causa raiz dos 6 problemas conhecidos

### 3.1 Chamadas sem o prefixo `/api`

**Situação: corrigido no código, com 2 riscos de configuração restantes.**

- Todo o frontend passa pelo client central: `apps/web/src/lib/api.ts:4` define `API_BASE_URL = ${VITE_API_URL || ''}/api`. Não há nenhum `fetch` solto no web. `GoogleButton.tsx:5` usa `API_BASE_URL`, e o refresh (`api.ts:34`) usa `api.defaults.baseURL`.
- **Risco 1 — prefixo duplicado.** `apps/web/.env.local` tem `VITE_API_URL="http://localhost:3333/api"`. Com a regra nova isso vira `…/api/api/…` localmente. Se a variável da Vercel também terminar em `/api`, produção tem o mesmo problema.
- **Risco 2 — `/health` não tem prefixo** (`apps/api/src/server.ts:71`). Um health check do Railway apontado para `/api/health` falha.
- Evidência de que o prefixo, hoje, não é o problema: a falha é de infraestrutura (item 1 do resumo).

```ts
// apps/web/src/lib/api.ts:4
export const API_BASE_URL = `${import.meta.env.VITE_API_URL || ''}/api`;
```

### 3.2 `GET /api/projects/:id` retornando 500

**Causa raiz (confirmada no código): o schema Prisma usa tabelas e colunas que nenhuma migration cria.**

```ts
// apps/api/src/lib/projectAccess.ts:4-7  (chamado em TODA rota de /projects/:id)
const project = await prisma.project.findFirst({
  where: { id: projectId, deleted_at: null },
  include: { members: true }          // tabela "ProjectMember"
});

// apps/api/src/routes/projects.ts:76-79  (2ª consulta da mesma rota)
include: { modules: true, members: { include: { user: { select: { nome: true, email: true } } } } }
```

- Em `apps/api/prisma/migrations/` há só 2 migrations (`init` e `add_settings`). A contagem de ocorrências de `ProjectMember`, `ProjectRole`, `ProjectComment`, `ProjectActivity`, `MarketResearch`, `pendentes` e `o_que_fazemos` nos `.sql` é **0**.
- `o_que_fazemos` (`schema.prisma:168`) e `pendentes` (`schema.prisma:189`) estão **só no working tree**, sem commit, e também sem migration. Como o `build` roda `prisma generate`, o Prisma passa a selecionar essas colunas em qualquer leitura de `Project`/`ModuleData`.
- `prisma migrate deploy` (script `start`) não cria nada disso. Resultado em um banco que seguiu só as migrations: `relation "ProjectMember" does not exist` / `column … does not exist` → exceção → o handler global devolve 500 genérico (`server.ts:103-109`) e o motivo só aparece no log.
- **O que o código não explica:** o 500 "só para alguns projetos". Pelo código, a falha seria para todos. Hipóteses: o banco foi sincronizado parcialmente com `prisma db push` em algum momento; ou o problema é específico de projetos com linhas em `ProjectMember` (relação `user` opcional). **Preciso da linha de erro do log do Railway** (Q3).

### 3.3 Retry sem controle na tela de projeto

**Situação: o limite de 1 retry existe, mas a correção está incompleta.**

O que foi corrigido (`apps/web/src/store/useProjectStore.ts:35-72`): `AbortController`, `attempt < 2`, ignora `CanceledError`.

O que sobrou:

| # | Problema | Onde |
|---|---|---|
| a | O `setTimeout` do retry não é cancelado ao navegar ou desmontar. Ele roda `loadProject(id, 2)` e pode escrever `projectId/modules` de um projeto antigo por cima do atual. | `useProjectStore.ts:67` |
| b | Retenta qualquer erro, inclusive 401/403/404/500 determinísticos, esperando 2 s em vão. Não verifica `error.response.status`. | `:65-67` |
| c | O mesmo `useEffect` de carga existe em **3 lugares** na mesma tela (`Layout.tsx:35-39`, `ModuleLayout.tsx:49-53` e em cada página de módulo, por exemplo `Ideacao.tsx:16-20`). Cada montagem dispara até 3 `loadProject`, cada um aborta o anterior, mas o servidor processa todos. | idem |
| d | `loadError` só é limpo por `loadProject`; `setProjectId` (que também o limpa) **nunca é chamado**. Ao trocar de projeto com erro ativo, a guarda `!loadError` impede nova carga e a tela fica presa no erro. | `useProjectStore.ts:33`, guardas nos efeitos |
| e | "Tentar novamente" em `Diagnostico.tsx:111` faz `window.location.reload()`. | `Diagnostico.tsx:111` |

### 3.4 Login Google com `oauth_failed_profile_load`

**O código que gera a mensagem é o frontend, não o backend.** `apps/web/src/pages/OAuthCallback.tsx:31-49` chama `GET /auth/me` com o token recebido na URL; qualquer exceção vira `oauth_failed_profile_load`.

```tsx
// OAuthCallback.tsx:31-33, 43-49
const response = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
...
} catch (e: any) { ... navigate('/login?error=oauth_failed_profile_load'); }
```

Isso significa que o fluxo Google **chegou até o callback do backend, gerou o token e redirecionou**. O que falhou foi a chamada XHR seguinte. O backend ainda mascara a causa: `apps/api/src/routes/auth.ts:97-99` converte **qualquer** erro (inclusive erro de banco) em 401 "Não autorizado".

Hipóteses, em ordem de probabilidade (nenhuma confirmável sem o console do navegador / log do Railway):

1. **CORS.** Em `apps/api/.env.example:18`, o exemplo é `ALLOWED_ORIGINS="http://localhost:5173,https://gcanvas.app"`, **sem `www`**. Mas `https://gcanvas.app` responde 308 para `https://www.gcanvas.app` (verificado), então a origem real do navegador é `www`. Se o Railway foi configurado copiando o exemplo, o preflight com `Authorization` é bloqueado. O login com Google "funciona até o callback" porque é navegação de página, não XHR, e por isso a falha só aparece depois.
2. **Rate limit atrás de proxy.** `server.ts:33-36` limita a 100 req/min por IP sem `trustProxy`; todos os usuários compartilham o IP do proxy do Railway e podem receber 429.
3. Banco inconsistente (3.2) ou migration `add_settings` não aplicada, o que quebra `findUnique` de `User` com `onboarding_ok`.
4. Prefixo duplicado `/api/api` (3.1), caso `VITE_API_URL` na Vercel termine em `/api`.

Defeitos adicionais confirmados no fluxo:

- Tokens trafegam na query string (`auth.ts:171`), ficando em histórico, logs e `Referer`. O `OAuthCallback` ainda faz `console.log` do prefixo do token e do perfil (`:30,35`).
- A resposta do `userinfo` não verifica `res.ok` (`auth.ts:115-118`).
- Mensagem de exceção bruta vai para a URL do front (`auth.ts:175-176`).
- **Account takeover por vinculação automática:** `auth.ts:134-144` vincula a conta Google a um usuário existente só pelo e-mail, sem checar `verified_email`, e o `register` não verifica e-mail. Quem registrar o e-mail da vítima antes controla a conta depois que a vítima entrar com Google.

### 3.5 Migrations × schema

**Inconsistentes.** Lista exata do que existe no schema e não existe em migration:

| Elemento | Status no Git |
|---|---|
| enum `ProjectRole`, tabelas `ProjectMember`, `ProjectComment`, `ProjectActivity`, `MarketResearch` | commitados no schema (commit `cb0ad66e`), **sem migration** |
| `Project.o_que_fazemos`, `ModuleData.pendentes` | **só no working tree**, sem commit, sem migration |

Observações:

- Os dois commits mais recentes mexem em *como* a migration roda no deploy (`ddb58085`, `fc078f0c`, `4a658176`), não no conteúdo. O script atual `prisma migrate deploy && tsx dist/server.js` (`apps/api/package.json:8`) não resolve a divergência.
- `README.md` manda rodar `prisma migrate dev --name init`, o que não bate com a pasta de migrations existente.
- Para produzir a migration correta é preciso `prisma migrate diff` contra o banco de produção. Não consultei nenhum banco.

### 3.6 Variáveis de ambiente

**Código × `.env.example`:**

| Variável | Lida em | `.env.example` (raiz) | `apps/api/.env.example` | Observação |
|---|---|---|---|---|
| `DATABASE_URL`, `REDIS_URL`, `FRONTEND_URL` | `config/env.ts` | sim | sim | `redis.ts:4` lê `REDIS_URL` direto, ignorando `env.ts` |
| `JWT_ACCESS_SECRET` | `env.ts:10`, `server.ts:39` | **não** | sim | |
| `JWT_REFRESH_SECRET` | `env.ts:11` | **não** | sim | **Nunca usada**: refresh e access são assinados com o mesmo segredo (4.1) |
| `COOKIE_SECRET` | `env.ts:12`, `server.ts:43` | **não** | sim | |
| `GEMINI_API_KEY` | `env.ts:9`, `ai.ts:3,7` | **não** | sim | `ai.ts` lê `process.env` direto e lança no import |
| `ALLOWED_ORIGINS` | `server.ts:22` | **não** | sim (sem `www`) | CORS usa só esta; `FRONTEND_URL` não entra no CORS |
| `GOOGLE_*` (3) | `server.ts:54-60` | sim | sim | `.env.example` do root usa callback `/api/auth/oauth/google/callback`, correto |
| `PORT`, `NODE_ENV` | `env.ts` | não | sim | |
| `LOG_LEVEL` | `logger.ts:4` | **não** | não | não documentada |
| `JWT_SECRET` | **ninguém** | **sim** | não | obsoleta, enganosa |
| `VITE_API_URL` | `web/src/lib/api.ts:4` | n/a | `apps/web/.env.example` | ver 3.1 |

Consequência prática: o `README` manda `cp .env.example .env` na raiz. Quem seguir isso sobe a API com `process.exit(1)` (`env.ts:22-29`) por faltar `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` e `GEMINI_API_KEY`. O default de CORS (`server.ts:24`) inclui `localhost:3000`, mas o Vite roda em `5173`.

---

## 4. Tabela de problemas

Severidade: C = crítica, A = alta, M = média, B = baixa. Esforço: P = até meio dia, M = 1–3 dias, G = mais de 3 dias.

| ID | Área | Arquivo:linha | Descrição | Sev. | Esf. |
|---|---|---|---|---|---|
| INF-01 | Infra | DNS `api.gcanvas.app` → Railway | API de produção responde 404 "Application not found" (`x-railway-fallback`) em todas as rotas | C | P |
| SEG-01 | Segurança | histórico git (`.env`, `apps/api/.env`) | Chaves Gemini/Google e URLs de DB/Redis commitadas e enviadas ao GitHub | C | P |
| DB-01 | Dados | `schema.prisma:74,168,189,401,411+` | Schema com 4 tabelas, 1 enum e 2 colunas sem migration | C | M |
| SEG-02 | Segurança | `routes/projects.ts:441` | `DELETE /:id/team/:memberId` apaga por `memberId` sem checar que pertence ao projeto: dono de qualquer projeto remove membro de outro (IDOR) | A | P |
| SEG-03 | Segurança | `routes/projects.ts:511` | `PUT …/comments/:commentId/resolve` atualiza por `commentId` sem checar o projeto (IDOR) | A | P |
| SEG-04 | Segurança | `routes/settings.ts:4-63` | Plugin sem hook de autenticação: `request.user` é undefined → todas as rotas dão 500. Ao corrigir, `GET /` devolve o `User` inteiro **incluindo o hash `senha`** (`:7-17`) | A | P |
| SEG-05 | Segurança | `routes/auth.ts:27-28,48-49,67-68` | Access (15 min) e refresh (7 d) assinados com o mesmo segredo e sem claim de tipo: o refresh token funciona como access token por 7 dias | A | P |
| SEG-06 | Segurança | `routes/exportRoutes.ts:25,39-42` | `project.nome/setor/objetivo` interpolados em HTML renderizado no Chromium (`--no-sandbox`): injeção de HTML/JS, SSRF e inclusão de arquivos locais no PDF | A | P |
| SEG-07 | Segurança | `server.ts:33-36`, `auth.ts:8,35` | Rate limit só global (100/min/IP), sem `trustProxy` (todos compartilham IP do proxy) e sem limite próprio em login/register/IA | A | P |
| SEG-08 | Segurança | `routes/auth.ts:134-144` | Vinculação Google por e-mail sem `verified_email` + registro sem verificação de e-mail = account takeover | A | P |
| SEG-09 | Segurança | `routes/auth.ts:171`, `OAuthCallback.tsx:30,35` | Access e refresh token na query string e prefixo do token no console | M | M |
| SEG-10 | Segurança | `routes/projects.ts:283` | `project` vindo de `checkProjectAccess` inclui `members` (e-mails de convidados) e vai inteiro no prompt do Gemini: PII para terceiro | M | P |
| SEG-11 | Segurança | `projects.ts:187,238,275,402,473`, `settings.ts` | Rotas novas sem validação Zod (`request.body as …`): `papel` inválido, `setor` indefinido no prompt, `formatId` livre no prompt | M | M |
| SEG-12 | Segurança | `auth.ts:30,51,70` | Um único `refresh:{userId}` no Redis: login em um aparelho derruba a sessão do outro. Logout não invalida o access token | M | M |
| SEG-13 | Segurança | `web/store/authStore.ts` | Tokens em `localStorage` (persist `gcanvas-auth`), expostos a XSS | M | M |
| SEG-14 | Segurança | `exportRoutes.ts:56,91,127`, `settings.ts:46` | `Content-Disposition` com nome do projeto sem sanitizar (caracteres fora de Latin-1 derrubam a resposta); erro bruto devolvido no JSON | B | P |
| SEG-15 | Segurança | `server.ts:110-117` | Stack trace na resposta quando `NODE_ENV != production` | B | P |
| API-01 | Backend | `routes/auth.ts:103-109` | `forgot-password`/`reset-password` são stubs que devolvem sucesso: "esqueci minha senha" não faz nada | A | M |
| API-02 | Backend | `lib/projectAccess.ts:15` | Nenhum código define `aceito_em`: convites nunca são aceitos e o convidado nunca ganha acesso | A | M |
| API-03 | Backend | `web/pages/pn/*.tsx:19-20` (10 arquivos) | Frontend chama `POST /projects/:id/modules/socratic`, que **não existe** no backend | A | M |
| API-04 | Backend | `routes/projects.ts:134-168` | 4 endpoints de IA são mocks com texto fixo (`swap/tows`, `canvas/sintese`, `pn_sumario/generate`, `pn_risco/identify`) | A | M |
| API-05 | Backend | `routes/projects.ts:206-221`, `Diagnostico.tsx:39-56` | Diagnóstico não é persistido (modelo `Diagnostic` sem uso) e a página chama a IA **a cada abertura** | A | P |
| API-06 | Backend | `routes/projects.ts:187-294` | Sem limite por plano/dia nas rotas de IA (existia na Fase 1); qualquer usuário autenticado consome Gemini até 100 req/min | A | M |
| API-07 | Backend | `routes/exportRoutes.ts:111,119` | PPTX lê módulo `pitch_gerado` e campo `topicos`, que não existem (pitch fica na tabela `Pitch` com `bullets`). PDF e DOCX só exportam 4 campos do projeto. Puppeteer exige Chromium no Railway | A | M |
| API-08 | Backend | `services/ai.ts:49,90,150,247` | `JSON.parse(response.text \|\| '{}')` sem validação: uma resposta vazia vira pitch/diagnóstico `{}` gravado ou devolvido; sem timeout nem retry; sem log de tokens | M | M |
| API-09 | Backend | `routes/projects.ts:327-329,342` | `investor-matching` lê `investimentoInicial`, mas o front grava `investimento` (`Financeiro.tsx:16`); compara estágio `Ideacao` (sem acento) com `Ideação` dos investidores. O score nunca pontua estágio nem ticket corretamente | M | P |
| API-10 | Backend | `routes/pitch.ts:27,43` | Pitch só acessível ao dono; o resto do sistema usa `checkProjectAccess` (membros ficam de fora) | B | P |
| API-11 | Backend | `routes/projects.ts:402-432` | `POST /team` sem tratamento de duplicado (P2002 vira 500) e aceita `papel='OWNER'` | M | P |
| API-12 | Backend | `routes/projects.ts:68-82` | `GET /:id` faz 2 consultas completas; a 1ª já carrega `members` | B | P |
| API-13 | Backend | `apps/api/package.json:8,36-42` | `start` usa `tsx` e `prisma`, ambos em `devDependencies`; `tsx dist/server.js` existe só porque `@gcanvas/shared` aponta `main` para `src/index.ts` | M | M |
| API-14 | Backend | `lib/logger.ts:3-12` | `pino-pretty` como transport também em produção; `console.error` em vez do logger (`auth.ts:174`, `ai.ts`, `settings.ts`) | B | P |
| API-15 | Backend | `routes/auth.ts:8-25` | Senha mínima de 6 caracteres; `perfil` (MENTOR/INVESTIDOR) escolhido livremente no cadastro | M | P |
| DB-02 | Dados | `schema.prisma` | Sem índices em FKs e filtros usados (`Project.user_id`, `deleted_at`, `Diagnostic/Pitch/MarketResearch/ProjectComment/ProjectActivity.project_id`, `ProjectMember.user_id`) | M | P |
| DB-03 | Dados | `schema.prisma` | Modelos sem uso no código: `Diagnostic`, `ActivityLog`, `AnalyticsEvent`, `LoginHistory`, `Consent`, `Notification`, `Organization`, `OrgMember`, `Subscription`, `Invoice`, `Mentor*`, `Certificate`, `UserBadge`, `ApiKey` | B | M |
| DB-04 | Dados | `schema.prisma:189` + `Ideacao.tsx:32-36` | Existe coluna `ModuleData.pendentes`, mas o front guarda `campo_pendente` dentro de `campos` | M | P |
| DB-05 | Dados | `packages/shared/src/projects.ts:13` | `campos: z.record(z.any())` sem schema por módulo | M | M |
| DB-06 | Dados | `schema.prisma` (`OAuthAccount`) | `access_token`/`refresh_token` do Google em texto puro | M | P |
| WEB-01 | Frontend | `OAuthCallback.tsx:49` | `oauth_failed_profile_load` (3.4) | A | M |
| WEB-02 | Frontend | `apps/web/.env.local`, `lib/api.ts:4` | Prefixo `/api` duplicado se `VITE_API_URL` já terminar em `/api` | M | P |
| WEB-03 | Frontend | `useProjectStore.ts:61-71` e efeitos | Retry incompleto (3.3 a–e) | M | P |
| WEB-04 | Frontend | `Ideacao.tsx:32-36` (+5 páginas do canvas) | `handleMarkPending` grava `String(!isPending)`; como `"false"` é truthy, **não dá para desmarcar "Ainda não sei"** | M | P |
| WEB-05 | Frontend | `useProjectStore.ts:82-89` | O % de conclusão conta chaves `*_pendente` como campo preenchido | M | P |
| WEB-06 | Frontend | `pn/Empresa.tsx:15` e 9 irmãos; `Riscos.tsx:16`; `Financeiro.tsx:16` | `totalFields` fixo em 5, mas os módulos têm 2 a 4 campos: nunca chegam a 100% (Riscos máx. 40%, Socioambiental e Tecnologia 60%, Empresa/Marketing/Mercado/Operacional/Pessoas/Produtos 80%) | M | P |
| WEB-07 | Frontend | `canvas/*.tsx` (`handleSocratic`, ~`:28-30`) | Botão "◈ IA" nos 5 módulos do Canvas só dá `alert("Mock Socrática…")` | A | M |
| WEB-08 | Frontend | `Dashboard.tsx:29`, `Projects.tsx:49`, `PitchGenerator.tsx:28,35,46-48` | `.catch(console.error)` / `.catch(() => {})`: falha de API aparece como "nenhum projeto" ou fica muda. Há 18 `alert()` espalhados | M | M |
| WEB-09 | Frontend | `web/src` (13 arquivos) | 53 usos de `border-radius` (contra a identidade chanfrada), `Space Mono` em `Diagnostico.tsx:81`, 22 variáveis CSS usadas e **não definidas** (`--bg-2`, `--bg-3`, `--primary`, `--surface-*`, `--bo`, `--ac`…), com fallbacks verdes `#00FFB2` de uma versão antiga | M | M |
| WEB-10 | Frontend | `lib/routes.ts:6,8,27` × `App.tsx` | `routes.mentor`, `routes.recuperarSenha` e `routes.publicProfile` não têm rota nem página | B | P |
| WEB-11 | Frontend | `pages/Landing.tsx` (646 linhas) × `pages/landing/*` | Duas landings coexistem | B | P |
| WEB-12 | Frontend | build | Bundle único de 961 KB, sem code splitting | B | P |
| QA-01 | Qualidade | `apps/api/test-*.ts` | Sem testes automatizados; scripts manuais usam `password` onde o schema exige `senha` e ficam fora de `src/` | M | G |
| QA-02 | Qualidade | `package.json` (api/web) | Script `lint` existe, mas não há `eslint` como dependência nem arquivo de configuração: `npm run lint` não funciona | B | P |
| REP-01 | Repositório | `git ls-files` | 75 arquivos de `dist/`, `.turbo/` e `node_modules/` versionados; scripts e HTMLs soltos na raiz | B | P |

---

## 5. Rotas do backend × chamadas do frontend

**Pares que não batem:**

| Frontend chama | Backend | Resultado |
|---|---|---|
| `POST /projects/:id/modules/socratic` (10 páginas PN) | não existe | 404 |
| `POST /projects/:id/modules/swap/tows` (`Swot.tsx:39`) | existe, mas é mock e o nome está errado (`swap` em vez de `swot`) | resposta fixa |
| `POST /projects/:id/modules/canvas/sintese` (`Canvas.tsx:32`) | mock | resposta fixa |
| `POST …/pn_sumario/generate`, `…/pn_risco/identify` | mock | resposta fixa |
| `GET /settings`, `PUT /settings/perfil` | existem, **sem auth** | 500 sempre |
| `PUT /settings/empresa` (comentado em `CompanySettings.tsx:47`) | não existe | tela não salva |
| `routes.mentor`, `/recuperar-senha`, `/p/:slug` | sem rota/página | rotas fantasma |

**Backend sem consumidor no frontend:** `GET /api/trails/` (lista), `GET /projects/:id/financial-summary`, `POST /auth/forgot-password`, `POST /auth/reset-password` (stubs).

**Uso de `fetch` solto × client central:** não há `fetch` solto no frontend. Tudo passa por `lib/api.ts`. Exceções benignas: o refresh usa `axios` direto (evita loop do interceptor, correto) e a exportação usa `responseType: 'blob'` sem tratar o JSON de erro.

**Tratamento de erro:**

- Backend: `setErrorHandler` global trata Zod e 429 e mascara o resto como 500 (`server.ts:81-119`). Nas rotas, `auth.ts:/me`, `/logout` e `/refresh` engolem qualquer exceção como 401. As rotas de IA não capturam erro do Gemini (viram 500 genérico).
- Frontend: ver WEB-08. O usuário vê "Erro ao exportar PDF" ou lista vazia sem distinguir offline, 401, 403 ou 500.

---

## 6. Modelo de dados

- 28 modelos e 9 enums no schema; cerca de 14 modelos sem uso (DB-03). O núcleo realmente usado: `User`, `OAuthAccount`, `Project`, `ModuleData`, `Pitch`, `MarketResearch`, `TrailProgress`, `ProjectMember`, `ProjectComment`, `ProjectActivity`, `SocialLinks`, `NotificationPref`.
- `Project.setor` e `estagio` são texto livre: o front grava `Ideacao|Validacao|Tracao|Escala`, os investidores usam `Ideação|Pré-Seed|Seed|Série A|Série B+` (API-09).
- `ModuleData` tem `@@unique([project_id, modulo])` (correto para o upsert). Faltam índices nas FKs (DB-02).
- Exclusão lógica (`deleted_at`) em `Project` e `User`, mas só `projectAccess` e a listagem respeitam; `pitch.ts` e `exportRoutes` passam por `checkProjectAccess`, ok.

---

## 7. Inconsistências em `ModuleData.campos` e entre módulos

| Aspecto | Canvas (`ideacao`, `ideario`, `swot`, `inovacao`, `gerenciais`, `kpi`, `canvas`) | Plano de Negócios (`pn_*`) |
|---|---|---|
| Nomes das chaves | camelCase (`ofertaValor`, `oQueFazemos`, `atividadesChave`) | minúsculas simples (`historico`, `pricing`) |
| Estado "pendente" | `campo_pendente` como string `"true"/"false"` dentro de `campos` | não existe |
| IA por campo | `alert` de mock | `POST …/socratic` inexistente |
| `totalFields` | correto (2, 5, 4, 4, 8; `kpi`=1) | fixo em 5, errado em 10 de 11 módulos |
| Tipo do valor | string, exceto `kpi.kpiList` (array de objetos) | string; `pn_financeiro` grava números como string (`String(value)`) |
| ID do módulo × página | `kpi` ↔ `Kpis`, `canvas` ↔ síntese | `pn_socioamb` ↔ `Socioambiental`, `pn_risco` ↔ `Riscos` |

Casos de chave que não bate com o rótulo:

- `Ideacao.tsx`: rótulo "O que motivou a criação do seu negócio agora?" → chave `cenarios`.
- `Produtos.tsx`: rótulo "Pesquisa e Desenvolvimento (P&D)" → chave `roadmap`.
- `Financeiro.tsx`: grava `investimento`, `receita`, `custos`; o backend (`projects.ts:327`) espera `investimentoInicial`.
- `missao` existe em `ideario` e `pn_sumario`; `canais` em `gerenciais` e `pn_marketing`. Não é erro (módulos distintos), mas o diagnóstico/pitch recebe tudo achatado em JSON sem normalização.
- O prompt de IA recebe `JSON.stringify(projeto)` com as chaves cruas (inclusive `*_pendente`), sem mapa chave → pergunta.

Também: `ModuleData.campos` é aceito como `record<any>` sem schema por módulo (DB-05), e o `pct_completo` é calculado no **cliente** e confiado pelo servidor (qualquer valor de 0–100 é aceito).

---

## 8. Produto: fluxo cadastro → projeto → módulos → IA → diagnóstico → pitch

| Etapa | Estado | Observações |
|---|---|---|
| Cadastro e login | Parcial | E-mail/senha implementado. Google implementado, mas com falha no callback (3.4) e sem verificação de e-mail. "Esqueci a senha" é stub (API-01). `onboarding_ok` é gravado mas o `OAuthCallback` tem `if (false)` no lugar do onboarding (`:38`). |
| Criar projeto | Funciona (se a API estiver de pé) | `NewProject` → `/app/projeto/:id/canvas`. |
| Abrir projeto | **Quebrado** (3.2/3.3) | 500 em `GET /projects/:id`; retry incompleto. |
| Preencher módulos | Funciona, com bugs | Autosave com debounce de 800 ms (`useProjectStore.ts:107-118`). `pct` errado (WEB-05/06), "pendente" irreversível (WEB-04). Falha de autosave só mostra `saveStatus='error'`, sem mensagem clara. |
| Trilhas (conteúdo de apoio) | Funciona | `trails.ts` estático, 533 linhas; progresso em `TrailProgress`. |
| IA por campo ("◈ IA") | **Não funciona** | Canvas: `alert` mock. PN: rota inexistente. |
| Síntese do Canvas, SWOT/TOWS, Sumário, Riscos | **Mock** | Texto fixo (API-04). |
| Diagnóstico | Parcial | Chama o Gemini de verdade, mas a cada abertura, sem salvar, sem limite (API-05/06). |
| Validação PMF | Parcial | Chama o Gemini, resultado não persistido. |
| Mercado (IA) | Parcial | Usa Google Search via Gemini e persiste em `MarketResearch` (tabela sem migration). |
| Pitch | Parcial | Gera e salva em `Pitch`; erro de geração não aparece ao usuário (`PitchGenerator.tsx:46-48`). O prompt recebe só o ID do formato, não a estrutura de `pitchFormats.ts`. |
| Investidores | Parcial | Matching por regras com dados estáticos, score distorcido (API-09). |
| Equipe e comentários | Quebrado | Convite nunca é aceito (API-02); IDORs (SEG-02/03). |
| Exportar | Parcial/raso | Conteúdo mínimo e PPTX vazio (API-07). |
| Mentor IA | **Ausente** | Só o helper de rota. |
| Configurações | **Quebrado** | `/api/settings` sempre 500 (SEG-04); Empresa não salva. |

### 8.1 Campos e perguntas: compostos, longos ou com jargão (mapeamento, sem reescrita)

Critério: rótulo/dica com mais de 75 caracteres, mais de uma pergunta, alternativas ("ou"), enumerações, ou termo técnico sem explicação. Varredura automática em `canvas/*.tsx` e `pn/*.tsx`: **52 ocorrências**. As principais:

**Compostos (mais de uma pergunta ou alternativas):**

- `Gerenciais.tsx`: "Do que você precisa fisicamente, intelectualmente ou financeiramente para o negócio rodar?"; "Como você vai se relacionar com o cliente antes, durante e depois da venda?"
- `Inovacao.tsx`: "A sua inovação está no produto, no processo ou na forma de vender?" (a dica tem 153 caracteres); dicas de Core e Adjacente têm duas perguntas.
- `Ideario.tsx`: dica de Missão ("Qual é o grande propósito…? Qual mudança você quer causar…?").
- `Swot.tsx`: dica de Fraquezas ("o que falta na sua equipe, na sua estrutura ou no seu produto? Onde vocês perdem…").
- `pn/Empresa.tsx`: "MEI, LTDA, S/A? Como está dividido o quadro societário (Cap Table)?" e "Onde a empresa opera? Existem plantas físicas ou é 100% remota/digital?"
- `pn/Pessoas.tsx`, `pn/Sumario.tsx`: dicas com duas perguntas.

**Longos (acima de 100 caracteres), os mais extensos:** `Inovacao.tsx` horizonte 3 (176), `Ideacao.tsx` promessa principal (137), `Inovacao.tsx` tipos (153), `Swot.tsx` ameaças (125), `Gerenciais.tsx` time (120), `Ideario.tsx` o que fazemos (122).

**Jargão ou termo em inglês sem glossário:**

| Local | Termo |
|---|---|
| `pn/Mercado.tsx` | "Tamanho do Mercado (TAM/SAM/SOM)", "Perfil do Cliente (Persona)" |
| `pn/Marketing.tsx` | "Política de Preços (Pricing)", "Estratégia de Aquisição (Funil)" |
| `pn/Pessoas.tsx` | "Estrutura e Organograma", "Perfil dos Fundadores (Key Personnel)" |
| `pn/Produtos.tsx` | "Pesquisa e Desenvolvimento (P&D)", "Portfólio", dica com "MVP, tração, maturidade, declínio", "roadmap" |
| `pn/Tecnologia.tsx`, `Socioambiental.tsx` | "Conformidade de Dados (LGPD)", "Governança Corporativa" |
| `pn/Empresa.tsx` | "Cap Table", "MEI, LTDA, S/A" |
| `pn/Sumario.tsx`, `Financeiro.tsx` | "Necessidade de Capital", "capital" |
| `canvas/Inovacao.tsx` | "Inovação Core / Adjacente / Transformacional" (modelo de 3 horizontes sem explicação) |
| `canvas/Swot.tsx`, `Canvas.tsx` | "TOWS", "SWOT", "Canvas" |
| `canvas/Kpis.tsx` | "KPI", "fórmula", "frequência" |
| `ai.ts` (prompts) | "Product-Market Fit", "TAM/SAM/SOM", "Sean Ellis" aparecem no texto que o modelo devolve ao usuário |

**Rótulos com barra ou duas ideias:** "Processo Produtivo/Entrega", "Portfólio de Produtos/Serviços". Os textos de `trails.ts` não foram varridos linha a linha; as etapas "Conceito" citam frameworks (Golden Circle, JTBD, Value Proposition Design) e autores sem explicar.

---

## 9. Segurança — resumo por rota

**Autenticação:** `projects`, `export`, `trails` e `pitch` usam hook `onRequest` com `jwtVerify`. `auth` verifica rota a rota. **`settings` não tem nada** (SEG-04).

**Autorização entre usuários:**

- Leitura/edição de projeto passa por `checkProjectAccess` (`lib/projectAccess.ts`). Um usuário **não** consegue acessar o projeto de outro por `GET/PUT/DELETE /projects/:id`; devolve 404/403. ✔
- Falha: IDs secundários não são amarrados ao projeto (SEG-02, SEG-03). `diagnostics/:id` e `pitch/:pitchId` verificam dono (`pitch.ts:27,43`), mas excluem membros.
- `GET /projects` lista também projetos em que o usuário é membro **aceito**; como ninguém aceita convites (API-02), na prática só lista os próprios.

**Segredos:** nenhum hardcoded no código atual (o fallback `'sua_chave_secreta_super_segura_aqui'` da Fase 1 não existe mais; `env.ts` falha o boot sem os segredos, o que é bom). O problema é o **histórico** (SEG-01). O `.gitignore` atual cobre `.env*`.

**CORS:** lista fixa por `ALLOWED_ORIGINS`, `credentials: true`; sem `www` no exemplo (3.4). **Cookies:** o `@fastify/cookie` só serve ao `state` do OAuth; `parseOptions.secure/sameSite` (`server.ts:44-47`) são opções de *leitura* e não configuram o cookie emitido. **Helmet:** padrão. **Rate limit:** global (SEG-07). **Zod:** presente em auth, projetos (criar/atualizar/módulo) e progresso de trilha; ausente nas demais rotas (SEG-11).

---

## 10. Qualidade

**Typecheck (`npm run typecheck` em cada pacote, no repo real, com o working tree atual):**

| Pacote | Resultado |
|---|---|
| `packages/shared` | 0 erros |
| `apps/api` | 0 erros |
| `apps/web` | 0 erros |

**Build** (feito com `tsc --outDir` e `vite build --outDir` para fora do repo):

| Pacote | Resultado |
|---|---|
| `packages/shared` | OK. `main` aponta para `./src/index.ts`, sem build real consumido |
| `apps/api` | `tsc` OK (0 erros). Não rodei `prisma generate` (alteraria `node_modules`). |
| `apps/web` | `tsc` OK, `vite build` OK em ~4 s; **aviso**: chunk único de 961 KB |

Observações:

- Não executei `npm run build` / `npm run typecheck` pela raiz (Turbo): ele grava em `.turbo/` e `dist/`, que estão versionados. Os comandos por pacote são equivalentes.
- Typecheck limpo **não** cobre o problema principal (3.2): o cliente Prisma gerado já conhece as tabelas do schema, então o TypeScript não vê a ausência das migrations.
- **Testes:** não há `api.test.ts`, nem Vitest/Jest, nem script `test`. Os `apps/api/test-*.ts` são scripts de depuração manual (ex.: `test-api.ts` faz login com `password`, mas o schema exige `senha`, então não passaria) e não rodam em CI. Cobertura efetiva: 0%.
- **Lint:** `npm run lint` não funciona (QA-02).
- Sem CI no repositório.

---

## 11. Perguntas em aberto

Tudo o que assumi ou não consegui confirmar:

1. **Q1 — Railway:** o serviço da API foi removido/pausado de propósito? O domínio `api.gcanvas.app` ainda está atribuído a algum serviço? (O CNAME aponta para `avtmb2ns.up.railway.app`, que responde fallback.) Também há dois registros A no apex `gcanvas.app` (`69.46.46.81` e `216.198.79.1`); o primeiro não parece ser da Vercel. Pode ser resíduo da GoDaddy.
2. **Q2 — Qual commit está em produção?** O HEAD local é de 03/08 e há 14 arquivos sem commit. Existe algo mais novo no GitHub? Não fiz `git fetch`.
3. **Q3 — Log do 500:** qual é a mensagem exata do erro de `GET /projects/:id` no Railway? E o banco de produção foi alguma vez sincronizado com `prisma db push`?
4. **Q4 — `oauth_failed_profile_load`:** o console do navegador (o `OAuthCallback` loga `Response status` e `Response data`, `:44-48`) mostra erro de CORS, 401, 429 ou 404? E o login por e-mail/senha funciona em produção?
5. **Q5 — Variáveis em produção (Railway e Vercel):** valor de `ALLOWED_ORIGINS` (inclui `www`?), `FRONTEND_URL`, `GOOGLE_CALLBACK_URL` e `VITE_API_URL` (termina em `/api`?). Não consultei a Vercel nem o Railway.
6. **Q6 — Repositório público ou privado?** Define a urgência de rotacionar as chaves de SEG-01 (recomendo rotacionar de qualquer forma).
7. **Q7 — Modelo Gemini:** `gemini-3.5-flash` é um ID válido na sua conta? O repo tem `apps/api/scripts/test-gemini.ts`, mas não o executei (consome cota e exige a chave).
8. **Q8 — Intenção do produto:** Mentor IA, convites de equipe, configurações de Empresa e "esqueci a senha" estão no escopo desta fase ou são backlog? Isso decide se corrigimos ou escondemos esses itens.
9. **Q9 — Fonte da verdade da identidade visual:** o "Sistema de design gcanvas" em `~/Empresas/gcanvas/dev/` é a referência? Usei só os tokens de `index.css`.
10. **Q10 — Trilhas:** o texto de `trails.ts` deve entrar na revisão de linguagem? Mapeei apenas campos e perguntas dos módulos, não os conteúdos das trilhas.
11. **Q11 — `~/Projects/gcanvas`:** pode ser arquivada/apagada? Contém `.env` e `node_modules` versionados.
12. **Limites da análise:** não conectei ao banco, não chamei endpoints autenticados, não executei fluxo no navegador e não rodei a IA. Os únicos acessos externos foram GETs sem autenticação em `api.gcanvas.app`, `gcanvas.app` e `www.gcanvas.app`, mais consultas DNS.

---

## 12. Próximos passos sugeridos (em ordem, nada foi executado)

**Fase 0 — Conter (hoje)**
1. **Rotacionar** a chave Gemini, o client secret do Google, a senha do banco e do Redis que estão no histórico do Git. Depois, limpar o histórico (`git filter-repo`) ou, no mínimo, assumir as chaves antigas como públicas. (SEG-01)
2. Descobrir o estado do Railway (Q1): religar o serviço, reatribuir o domínio, conferir variáveis (Q5). (INF-01)

**Fase 1 — Destravar produção (1–3 dias)**
3. Obter o log do 500 (Q3) e, com `prisma migrate diff` contra o banco real, **gerar a migration que falta** (4 tabelas, 1 enum, 2 colunas, índices). Commitar `schema.prisma` + migration juntos. (DB-01, 3.2, 3.5)
4. Colocar `www.gcanvas.app` em `ALLOWED_ORIGINS` e corrigir o exemplo; ativar `trustProxy`; alinhar `.env.example` da raiz com o da API. (3.4, 3.6, SEG-07)
5. Fazer `/auth/me` devolver 500 para erro interno e 401 só para token inválido; remover `console.log` do token; mensagem de erro útil no login. (WEB-01)
6. Corrigir `VITE_API_URL` (sem `/api`) no `.env.local` e na Vercel. (3.1)

**Fase 2 — Fechar buracos de segurança (2–4 dias)**
7. IDORs (SEG-02, SEG-03): filtrar por `project_id` junto com o id secundário.
8. `settings`: adicionar hook de autenticação, usar `select` sem `senha`, validar com Zod. (SEG-04)
9. Separar `JWT_REFRESH_SECRET` e marcar tipo de token; rotacionar refresh por dispositivo. (SEG-05, SEG-12)
10. Escapar/sanitizar HTML do PDF e bloquear rede/arquivos no Puppeteer, ou trocar por geração sem navegador. (SEG-06)
11. Checar `verified_email` na vinculação Google e passar tokens por fragmento/cookie em vez de query. (SEG-08, SEG-09)
12. Zod nas rotas restantes; limites de uso de IA por plano; rate limit específico em login/register. (SEG-07, SEG-11, API-06)

**Fase 3 — Consertar o fluxo do produto (1–2 semanas)**
13. Decidir o destino de cada item incompleto (Q8). Implementar o endpoint `socratic` real e substituir os mocks; ou esconder os botões até existirem. (API-03/04, WEB-07)
14. Persistir diagnóstico e PMF; mostrar o histórico e parar de chamar a IA a cada abertura. (API-05)
15. Corrigir o cálculo de conclusão, o "pendente" e o `totalFields`; normalizar chaves de `campos` com um schema por módulo no `shared`. (WEB-04/05/06, DB-04/05)
16. Implementar aceite de convite (ou retirar a tela de equipe) e consertar exportação com o conteúdo real dos módulos e do pitch. (API-02, API-07)
17. Consolidar o carregamento de projeto em um único ponto, cancelar o retry no unmount e não retentar 4xx. (WEB-03)

**Fase 4 — Qualidade e acabamento**
18. Montar testes: Vitest para rotas da API (auth, ACL de projeto, IDORs) e smoke test de migrations em banco efêmero; CI com typecheck + build + testes. (QA-01)
19. Configurar ESLint de verdade; limpar `dist/`, `.turbo/`, `node_modules/` e os arquivos soltos do Git e da raiz. (QA-02, REP-01)
20. Revisão de linguagem dos campos mapeados na seção 8.1 e criação de glossário para os termos técnicos.
21. Alinhar a UI à identidade: remover `border-radius`, definir ou substituir as 22 variáveis CSS ausentes, trocar `Space Mono`. (WEB-09)
22. Code splitting das rotas; remover a landing duplicada e o código morto (modelos sem uso, `routes.mentor`). (WEB-10/11/12, DB-03)
