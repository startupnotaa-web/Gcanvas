# Design system G-Canvas — tema claro "papel e tinta"

Fonte dos tokens: [`apps/web/src/styles/tokens-light.css`](../apps/web/src/styles/tokens-light.css).
Nesta rodada só a landing (`apps/web/src/pages/landing/`) consome o tema claro. O app autenticado continua no tema escuro de `src/index.css` até a migração.

## 1. Origem

A metodologia G-Canvas nasceu como livro impresso: papel branco, blocos pretos, um quadro de modelagem com faixas de título pretas e caixas de contorno fino (`docs/metodologia/gcanvas.pdf`, página 1). O tema claro é uma volta a essa origem. A marca (gradiente rosa → roxo) entra como acento raro sobre a base de papel e tinta, não como fundo.

## 2. Tokens

### Cor — papel e tinta

| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#F7F5F0` | Fundo |
| `--paper-2` | `#EFECE4` | Superfícies, cards |
| `--paper-3` | `#E4E0D6` | Hover, divisórias fortes |
| `--ink` | `#111111` | Texto principal e blocos pretos |
| `--ink-2` | `#3D3D3D` | Texto secundário; **único tom para labels de 11px** |
| `--ink-3` | `#6B6860` | Legendas — só ≥ 14px e só sobre `--paper` ou `--paper-2` |
| `--rule` | `rgba(17,17,17,.12)` | Bordas |
| `--rule-strong` | `rgba(17,17,17,.28)` | Tracejado decorativo do quadro |

### Cor — marca

| Token | Valor | Uso |
|---|---|---|
| `--gradient-brand` | `#ED1E5A → #C4267E → #9B2AA0` (135°) | Original. Só preenchimentos **sem texto** (barra de progresso, marcador de item ativo) |
| `--gradient-brand-ink` | `#D6194F → #C4267E → #9B2AA0` (135°) | **Superfícies com texto branco** (botão primário, selo) e **texto em gradiente** |
| `--brand-accent` | `#D6194F` | Cor sólida de fallback do texto em gradiente |
| `--gold` | `#FBB614` | **Nunca texto.** Só preenchimento, marca-texto e sublinhado |

> **Por que dois gradientes.** O início original `#ED1E5A` dá 4,26:1 com texto branco, abaixo dos 4,5:1. Começar em `#D6194F` dá 5,11:1. O logo mantém as cores originais.

### Gradiente: lista fechada de usos

1. Logo
2. Botão primário
3. Um destaque por seção
4. Item ativo
5. Barra de progresso preenchida

Nunca em fundo de seção. Texto em gradiente: só sobre `--paper` ou em tamanho grande (≥ 24px). Sobre `--paper-2` o início dá 4,33:1.

### Forma

| Token | Valor |
|---|---|
| `--chamfer-sm` / `-md` / `-lg` | 6px / 10px / 16px (corte a 45°, cantos superior-esquerdo e inferior-direito) |
| `--clip-sm` / `-md` / `-lg` | `clip-path` pronto para cada chanfro |
| `--clip-hex` | Hexágono (selo, marcador) |
| `--radius-max` | **2px.** Nenhum `border-radius` acima disso |

`clip-path` corta também `outline`. Por isso o chanfro dos botões vive em `::before`/`::after`, e o foco é desenhado no elemento (ver §5).

### Tipografia

| Papel | Fonte | Peso | Tamanho |
|---|---|---|---|
| Display | Syne | 800, tracking `-0.03em` | 64px (40px abaixo de 768px) |
| h2 | Syne | 800 | 36px (28px abaixo de 768px) |
| h3 | Syne | 800 | 20px |
| Corpo | IBM Plex Mono | 400 | 15px, entrelinha 1,7 |
| Label | IBM Plex Mono | 500 | 11px, maiúsculas, `+0.18em`, cor `--ink-2` |

Linha de texto corrido: no máximo 46ch.

**Fontes servidas do próprio domínio** (`apps/web/public/fonts/`, subconjunto latino, 86 KB no total), declaradas em `@font-face` inline no `index.html`, com `preload` de Syne e IBM Plex Mono 400. O pedido bloqueante ao Google Fonts foi removido; foi isso que levou o desempenho mobile no Lighthouse de 73 para 99.

### Espaçamento e layout

Escala fixa: `--space-4/8/12/16/24/32/48/64/96`.
Container único: `--container` 1200px, gutter 24px (48px a partir de 768px).
Padding vertical de seção: 64px mobile, 96px desktop.
Alinhamento à esquerda em tudo, exceto hero e CTA final.

### Movimento

| Token | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Único easing de entrada |
| `--dur-quick` | 150ms | Hover, foco |
| `--dur-standard` | 450ms | Entradas de bloco |
| `--dur-slow` | 700ms | Desenho de traço |
| `--stagger` | 80ms | Cascata |

Personalidade: premium, sem overshoot. Nada pula, nada balança. Sequências rodam uma vez, sem loop.

## 3. Contraste (WCAG 2.1, medido)

| Texto | Fundo | Razão | Veredito |
|---|---|---|---|
| `--ink` | `--paper` | 17,33 | passa |
| `--ink` | `--paper-3` | 14,33 | passa |
| `--ink-2` | `--paper` / `-2` / `-3` | 9,97 / 9,20 / 8,24 | passa |
| `--ink-3` | `--paper` | 5,11 | passa |
| `--ink-3` | `--paper-2` | 4,71 | passa |
| `--ink-3` | `--paper-3` | **4,22** | **falha. Não usar**|
| `--gold` | `--paper` | **1,63** | **falha. Nunca texto** |
| `--ink` | `--gold` | 10,61 | passa (texto sobre marca-texto/preenchimento dourado) |
| `#D6194F` | `--paper` | 4,69 | passa (texto em gradiente) |
| `#D6194F` | `--paper-2` | **4,33** | falha para texto pequeno; só grande |
| `#9B2AA0` | `--paper` | 5,96 | passa |
| branco | `#ED1E5A` | **4,26** | **falha. Por isso `--gradient-brand-ink`** |
| branco | `#D6194F` | 5,11 | passa |
| branco | `#C4267E` / `#9B2AA0` | 5,35 / 6,50 | passa |

## 4. Componentes (landing)

### Botão (`.gl-btn`)

| Variante | Quando usar | Visual |
|---|---|---|
| `--primary` | Uma ação principal por tela | `--gradient-brand-ink`, texto branco 14px/600. Hover: preenche com `--ink` |
| `--secondary` | Ação de apoio | Contorno de 1px em `--ink` sobre `--paper`. Hover: fundo `--paper-3` |

Estados: default, hover (150ms), `:focus-visible` (contorno `--ink` 2px, afastado 3px), ativo. Altura mínima 48px. Link (`<a>`), não `<button>`, quando navega.

### Quadro G-Canvas (`GCanvasBoard`)

Reprodução do quadro impresso, proporção 1,43:1. Geometria em `landing/boardData.ts` (espaço 1000×700); contornos em SVG gerados da mesma fonte dos blocos HTML.

Partes: moldura tracejada · faixa preta de título · caixa chanfrada com rótulo · selo hexagonal.

Sequência única (~3,5 s): contornos da esquerda para a direita → faixas em cascata de 80ms → digitação em 4 caixas → selo. Dispara quando o quadro entra na tela. Com `prefers-reduced-motion`, nasce preenchido e estático.

Acessibilidade: `role="img"` com descrição; conteúdo interno é decorativo.

### Seções da landing

| Padrão | Uso |
|---|---|
| Trilha com linha desenhada no scroll (`Maturity`) | Sequência de etapas. A linha é a barra de progresso, o único destaque em gradiente da seção |
| Passo numerado com recorte de tela (`HowItWorks`) | Cada passo revela um recorte das réplicas em `landing/screens/`, uma vez, com `clip-path` |
| Réplica do Mentor em bloco preto (`Mentor`, `screens/MentorScreen`) | Única seção em `--ink`. Os dois modos são botões de verdade (`ScreenFrame interactive`, grupo em vez de imagem): a mesma frase do aluno, uma resposta de exemplo por modo, na região `aria-live`. Único movimento: o sublinhado âmbar se desenha sob a pergunta final ao entrar na tela e a cada troca. Selo "Demonstração" |
| Livro-razão "hoje / em breve" (`Coordination`) | Separa o que existe do que não existe. Itens futuros em tracejado |
| Formulário (`.gl-input`, `.gl-field`) | Rótulo sempre visível, sem placeholder como rótulo, foco em `--ink` |

Regra de honestidade: toda afirmação de funcionalidade aponta para algo que existe no código. O que não existe aparece como "em breve" ou não aparece.

## 5. Regras de acessibilidade

- Foco visível sempre: `outline: 2px solid var(--ink); outline-offset: 3px`.
- Contraste mínimo 4,5:1 em todo texto. Auditoria da landing (44 combinações de cor medidas no DOM): nenhuma abaixo do mínimo. Os textos brancos sobre gradiente dos botões e do selo são medidos à mão (5,11:1 a 6,50:1), porque o gradiente é um pseudo-elemento.
- Lighthouse (build de produção, mobile): desempenho 99, acessibilidade 100, boas práticas 100, SEO 100. Desktop: 100 em todos.
- Alvos de toque ≥ 44px (links de texto recebem `min-height: 44px` em vez de texto maior).
- Anel de foco claro (`--paper`) sobre fundos `--ink`: o anel padrão some sobre preto (razão 1:1).
- `prefers-reduced-motion`: estado final direto, sem transição.
- Link "Pular para o conteúdo" no topo.

## 6. Isolamento do app

O `index.css` do app define estilos globais para `h1–h6`, `a`, `button`, `input`, `.card`, `.badge` e `.btn-primary`, e carrega **depois** da landing. Por isso toda regra da landing vive sob `.gl` e usa o prefixo `gl-`/`gb-`. Ao migrar o app para o tema claro, esses globais devem ser substituídos pelos tokens deste arquivo.

## 7. Pendências conhecidas

- Migrar o app autenticado (hoje há 53 `border-radius` e 22 variáveis CSS não definidas; ver `ANALISE_PROJETO.md`, WEB-09).
- Definir tokens semânticos (sucesso, erro, aviso) para o tema claro.
- Componentes de formulário (entram com a seção de contato).
