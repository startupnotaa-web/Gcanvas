# gcanvas.app — vídeo de apresentação (Remotion)

Vídeo de 42 s para a seção de vídeo da landing e para apresentações, em tema claro ("papel e tinta").
Público: coordenadores de curso, gestores de incubadoras e pró-reitorias. Tom sóbrio, sem narração.

## Comandos

Rode dentro de `apps/video`. Na primeira vez: `npm install` na raiz do monorepo.

| O quê | Comando | Saída |
|---|---|---|
| Prévia no navegador | `npx remotion studio` | — |
| 16:9, 1920×1080, 30 fps, 42 s | `npm run render:16x9` | `out/16x9.mp4` |
| 9:16, 1080×1920, 30 fps, 42 s | `npm run render:9x16` | `out/9x16.mp4` |
| Loop mudo de 8 s (cena 2) | `npm run render:loop` | `out/loop.mp4` |
| Poster (quadro completo) | `npm run render:poster` | `out/poster.jpg` |
| Tudo | `npm run render:all` | os quatro acima |

Os comandos equivalentes sem npm:

```bash
npx remotion render Main16x9 out/16x9.mp4 --codec=h264 --crf=18
npx remotion render Main9x16 out/9x16.mp4 --codec=h264 --crf=18
npx remotion render Loop out/loop.mp4 --codec=h264 --crf=18 --muted
npx remotion still Poster out/poster.jpg --image-format=jpeg --jpeg-quality=92
```

`16x9.mp4`, `loop.mp4` e `poster.jpg` são copiados para `apps/web/public/video/`. `9x16.mp4` fica só em `out/` (redes sociais).
Não há script `build` neste pacote de propósito: o `turbo run build` do deploy não deve renderizar vídeo.

## Roteiro e grade de 90 BPM

A linha do tempo usa 90 BPM a 30 fps: **1 batida = 20 quadros**, 1 compasso = 80 quadros. Todo corte cai numa batida inteira.

| Cena | Tempo | Quadros | Batidas | Conteúdo |
|---|---|---|---|---|
| 1 | 0–4 s | 0–120 | 0–6 | O logo se desenha em traço de tinta, ganha o gradiente original e entra "gcanvas.app" (batida 4) |
| 2 | 4–12 s | 120–360 | 6–18 | O quadro G-Canvas se monta. "Estruture a ideia em um quadro." |
| 3 | 12–20 s | 360–600 | 18–30 | A câmera avança até a caixa "Ideia" e corta para o campo da tela de Ideação. "Perguntas que fazem o aluno pensar." |
| 4 | 20–28 s | 600–840 | 30–42 | A trilha Pré-incubação → Incubação → Aceleração se desenha; cada etapa acende nas batidas 1, 5 e 9 da cena. "Integrado à matriz curricular." |
| 5 | 28–36 s | 840–1080 | 42–54 | Módulo G-Canvas, diagnóstico (alertas e recomendações, sem nota) e pitch com score; 4 batidas cada |
| 6 | 36–42 s | 1080–1260 | 54–63 | "Da ideia ao pitch." (só aqui), a atribuição da metodologia e a assinatura; termina em repouso por ≥ 1,5 s |

### Formatos

- **16:9**: composição `Main16x9`.
- **9:16**: composição `Main9x16`, mesma narrativa recortada. Os componentes leem a proporção do canvas. No quadro, a câmera faz panorâmica a 1,6× sobre as colunas 1 e 2 e recua para o quadro inteiro no fim; as legendas ficam nas margens seguras das redes sociais.
- **Loop**: composição `Loop` = cena 2 inteira (240 quadros). Começa e termina em papel em branco: o quadro se monta, segura ~1 s e dissolve, então fecha sem corte.
- **Poster**: `Poster` = quadro completo da cena 2 (quadro 205 da cena).

## De onde vem cada coisa

O vídeo reaproveita o que a landing já tem, sem cópia de screenshots:

| Uso | Origem |
|---|---|
| Tokens (papel `#F7F5F0`, tinta, gradiente, âmbar, chanfros, easing) | `apps/web/src/styles/tokens-light.css`, importado em `src/Root.tsx` |
| Geometria e textos do quadro | `apps/web/src/pages/landing/boardData.ts` |
| Telas (módulo, diagnóstico, pitch) | `apps/web/src/pages/landing/screens/` (réplicas em HTML, com a etiqueta "Exemplo ilustrativo") |
| Trilha de maturidade | mesmos nomes, períodos e tópicos de `landing/sections/Maturity.tsx` |
| Logo | caminhos de `apps/web/src/components/Logo.tsx` (`src/logoPaths.ts`), com as cores originais |
| Fontes | cópia de `apps/web/public/fonts/` (Syne 800 e IBM Plex Mono) em `public/fonts/` |

`src/Board.tsx` refaz o `GCanvasBoard` do hero como função pura do quadro atual (o original usa relógio e `IntersectionObserver`, que o Remotion não renderiza de forma determinística). Não tem o selo "Pronto para o pitch", para a tagline só aparecer na cena 6.

Regras do design system aplicadas (`docs/design-system.md`): gradiente original só no logo e em preenchimentos sem texto (barra da trilha); texto em gradiente usa `--gradient-brand-ink` (início `#D6194F`) sobre o papel; âmbar nunca como cor de texto; sem `border-radius`; um easing de entrada (`cubic-bezier(0.16,1,0.3,1)`), sem overshoot.

### Honestidade do conteúdo

- Tudo que vem de tela do app é **ilustrativo**: o projeto "Cozinha Coletiva" é fictício e a etiqueta "Exemplo ilustrativo" aparece em todas as telas e no quadro.
- **O Mentor ainda não existe no app.** A cena 3 só usa o texto do campo e a linha "Aprofundar:" do `ModuleScreen`, que são do app. Nenhuma frase sugere chat nem um mentor respondendo.
- O diagnóstico aparece sem nota (o app real não tem nota, só alertas, pontos fortes e recomendações). O score aparece apenas no pitch.

## Trilha (áudio)

**Decisão: o vídeo é renderizado sem música.** O áudio é uma camada opcional (`withAudio`, desligada por padrão).

Critério: faixa instrumental, calma, sem voz, com andamento entre 85 e 95 BPM (ajustável a 90 BPM em até ±3%). Das 5 faixas do pacote do video-shotcraft, medidas com `librosa` (BPM, energia RMS, parcela percussiva e densidade de ataques):

| Faixa | Autor | Gênero | BPM medido | RMS | Parte percussiva | Ataques/s | Veredito |
|---|---|---|---|---|---|---|---|
| `g-eazy-nba-type` | Arulo | Hip hop | 86,1 | 0,111 | 0,22 | 4,12 | Descartada: hip-hop, não combina com o tom (decisão do projeto) |
| `tonight-hiphop` | Michael Ramir C. | Hip hop | 103,4 | 0,404 | 0,20 | 4,98 | Descartada: hip-hop e a de maior energia |
| `cat-walk` | Arulo | House | 129,2 | 0,141 | 0,34 | 4,44 | Descartada: 129 BPM e a mais percussiva |
| `house-vibez` | Lily J | House | 123,0 | 0,229 | 0,19 | 4,94 | Descartada: 123 BPM |
| `bgm-tech-house` | Mixkit | Tech house | 123,0 | 0,208 | 0,22 | 5,91 | Descartada: 123 BPM e densa; fonte não rastreável |

Nenhuma faixa não-hip-hop fica entre 85 e 95 BPM (as de house teriam de ser desaceleradas em ~27%, o que as descaracteriza), então nenhuma serve.

### Fonte e licença das faixas avaliadas

Todas do **Mixkit Stock Music** ([licença](https://mixkit.co/license/#musicFree): uso gratuito, inclusive comercial, sem obrigação de atribuição; não pode ser redistribuída como arquivo de música isolado). Os arquivos não estão neste repositório.

| Faixa | URL de origem |
|---|---|
| Cat Walk (Arulo) | https://assets.mixkit.co/music/371/371.mp3 |
| G Eazy NBA type (Arulo) | https://assets.mixkit.co/music/403/403.mp3 |
| House Vibez (Lily J) | https://assets.mixkit.co/music/745/745.mp3 |
| Tonight (Michael Ramir C.) | https://assets.mixkit.co/music/841/841.mp3 |
| Tech House | sem URL registrada no pacote; confirmar a licença antes de qualquer uso |

Fonte do pacote: `assets/audio/ATTRIBUTION.md` do video-shotcraft.

### Como colocar uma trilha depois

1. Escolha uma faixa instrumental e calma, com licença que permita uso comercial. Meça o BPM real (por exemplo com `librosa.beat.beat_track`).
2. Se o BPM ficar entre 87,4 e 92,8, rode:
   ```bash
   scripts/prepare-audio.sh caminho/da/faixa.mp3 <BPM real>
   ```
   O script ajusta o andamento a 90 BPM (recusa se o ajuste passar de ±3%), aplica passa-baixa de 3,5 kHz e corta em 44 s, gravando `public/audio/trilha.mp3` (não versionado).
3. Renderize com a camada ligada:
   ```bash
   npx remotion render Main16x9 out/16x9.mp4 --codec=h264 --crf=18 --props='{"withAudio":true}'
   ```
   O Remotion aplica ganho de ≈ -19 dB, fade in de 1 s e fade out de 1,5 s (`src/Main.tsx`). Para outro arquivo: `--props='{"withAudio":true,"audioSrc":"audio/outra.mp3"}'`.
4. Registre aqui a fonte e a licença da faixa escolhida.

O loop e o poster nunca levam áudio.

## Estrutura

```
src/
  index.ts · Root.tsx        entrada e composições (Main16x9, Main9x16, Loop, Poster)
  Main.tsx                   linha do tempo das 6 cenas + camada de áudio opcional
  theme.ts                   FPS, BPM, batidas, durações e easings
  Board.tsx                  quadro G-Canvas guiado por quadro
  ui.tsx                     papel, títulos em máscara, etiqueta "Exemplo ilustrativo"
  scenes/                    LogoScene · BoardScene · IdeaScene · TrailScene · ScreensScene · ClosingScene
scripts/prepare-audio.sh     prepara a trilha (opcional)
```

Para ajustar um tempo, mexa em `src/theme.ts` (durações das cenas) e nos quadros dentro de cada cena. Não use `transition` nem `animation` de CSS: o Remotion só renderiza o que depende de `useCurrentFrame()`.
