# Legado da Fase 2 (referência, não é código ativo)

Copiado em 04/11/2026 de `~/Projects/gcanvas` (snapshot antigo, branch `master`,
commit `ced66a62` + alterações em stage de 02/11/2026) antes de a pasta ser apagada.

Contém a implementação do **Mentor IA socrático** e da **sugestão por campo (◈ IA)**,
que não existem no repositório atual (ver ANALISE_PROJETO.md, API-03 e WEB-07).

- `apps/api/src/routes/mentor.ts`, `prompts/mentor.ts` — chat do Mentor
- `apps/api/src/prompts/suggest.ts` — sugestão socrática por campo
- `apps/api/src/routes/diagnostics.ts`, `prompts/diagnostics.ts` — diagnóstico persistido
- `apps/api/src/lib/rateLimit.ts` — limite de uso de IA por plano
- `apps/api/src/services/ai.ts`, `prisma/schema.prisma` — versões da época, para comparar
- `apps/web/src/pages/Mentor.tsx`, `Diagnostics.tsx`, `components/Field.tsx`

Antes de reaproveitar: revisar contra o schema e os tokens atuais.
