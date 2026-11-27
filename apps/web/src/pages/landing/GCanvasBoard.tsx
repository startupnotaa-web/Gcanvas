import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BOARD_H,
  BOARD_W,
  BOX_CHAMFER,
  badge,
  boxes,
  crossLines,
  exampleProject,
  frames,
  strips,
  type Box,
  type TypedKey,
} from './boardData';

type Mode = 'idle' | 'playing' | 'static';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Moldura do quadro → cor do bloco (mesmos nomes do painel, styles/board-tints.css). */
const FRAME_TINT: Record<string, string> = {
  ideacao: 'ideacao',
  descricao: 'canvas',
  ideario: 'ideario',
  avaliacao: 'swot',
  inovacao: 'inovacao',
  acoes: 'gerenciais',
  kpi: 'kpi',
};
const tintOfBox = (b: Box) =>
  FRAME_TINT[frames.find((f) => b.x >= f.x && b.x + b.w <= f.x + f.w && b.y >= f.y && b.y + b.h <= f.y + f.h)?.id ?? ''];

const pctX = (v: number) => `${(v / BOARD_W) * 100}%`;
const pctY = (v: number) => `${(v / BOARD_H) * 100}%`;

/** Caixa com cantos superior-esquerdo e inferior-direito chanfrados a 45°. */
function boxPath({ x, y, w, h }: Box, c = BOX_CHAMFER) {
  return `M${x + c} ${y}H${x + w}V${y + h - c}L${x + w - c} ${y + h}H${x}V${y + c}Z`;
}

const typedKeys = Object.keys(exampleProject.typed) as TypedKey[];

const ARIA_LABEL =
  'Quadro do projeto sendo preenchido com um projeto exemplo, a startup fictícia Vigia do Pomar: ' +
  'a ideia, uma força, a missão e o faturamento mensal são escritos nas caixas, ' +
  'e ao final aparece o selo "Pronto para o pitch".';

/**
 * O quadro do projeto, em HTML/CSS + SVG, que se monta uma única vez.
 * Sequência (~3,5 s): contornos → faixas pretas → digitação → selo.
 * Com prefers-reduced-motion o quadro nasce preenchido e estático.
 */
export function GCanvasBoard() {
  const rootRef = useRef<HTMLDivElement>(null);
  const typedRefs = useRef<Partial<Record<TypedKey, HTMLSpanElement | null>>>({});
  const [mode, setMode] = useState<Mode>(() => (prefersReducedMotion() ? 'static' : 'idle'));

  // Modo estático: escreve os textos antes da pintura.
  useLayoutEffect(() => {
    if (mode !== 'static') return;
    for (const k of typedKeys) {
      const el = typedRefs.current[k];
      if (el) el.textContent = exampleProject.typed[k];
    }
  }, [mode]);

  // Dispara a sequência quando o quadro entra na tela (no mobile ele fica abaixo do texto).
  useEffect(() => {
    if (mode !== 'idle') return;
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setMode('playing');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMode('playing');
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [mode]);

  // Digitação guiada pelo relógio (não por timers encadeados): o ritmo não deriva.
  useEffect(() => {
    if (mode !== 'playing') return;
    const t0 = performance.now();
    const shown: Partial<Record<TypedKey, number>> = {};
    let raf = 0;

    const tick = (now: number) => {
      const t = now - t0;
      let pending = false;
      for (const k of typedKeys) {
        const el = typedRefs.current[k];
        if (!el) continue;
        const full = exampleProject.typed[k];
        const { start, perChar } = exampleProject.timing[k];
        const n = t < start ? 0 : Math.min(full.length, Math.floor((t - start) / perChar) + 1);
        if (n !== shown[k]) {
          shown[k] = n;
          el.textContent = full.slice(0, n);
          const wrap = el.parentElement;
          if (wrap) wrap.dataset.typing = n > 0 && n < full.length ? 'true' : 'false';
        }
        if (n < full.length) pending = true;
      }
      if (pending) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <div
      ref={rootRef}
      className="gb"
      data-mode={mode}
      role="img"
      aria-label={ARIA_LABEL}
      style={{ ['--seal-at' as string]: `${exampleProject.sealAt}ms` }}
    >
      {/* Molduras tracejadas (aparecem primeiro, discretas) */}
      {frames.map((f) => (
        <div
          key={f.id}
          className="gb-frame"
          style={{ left: pctX(f.x), top: pctY(f.y), width: pctX(f.w), height: pctY(f.h) }}
        />
      ))}

      {/* 1. Contornos: desenhados da esquerda para a direita */}
      <svg
        className="gb-svg"
        viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
        aria-hidden="true"
        focusable="false"
      >
        {boxes.map((b) => (
          <path
            key={`f-${b.id}`}
            className="gb-fill"
            data-tint={tintOfBox(b)}
            d={boxPath(b)}
            style={{ ['--d' as string]: `${Math.round(120 + (b.x / BOARD_W) * 520)}ms` }}
          />
        ))}
        {boxes.map((b) => (
          <path
            key={b.id}
            className="gb-stroke"
            d={boxPath(b)}
            pathLength={1}
            style={{ ['--d' as string]: `${Math.round(120 + (b.x / BOARD_W) * 520)}ms` }}
          />
        ))}
        {crossLines.map(([x1, y1, x2, y2], i) => (
          <path
            key={i}
            className="gb-stroke"
            d={`M${x1} ${y1}L${x2} ${y2}`}
            pathLength={1}
            style={{ ['--d' as string]: `${Math.round(120 + (x1 / BOARD_W) * 520)}ms` }}
          />
        ))}
      </svg>

      {/* Rótulos e texto digitado */}
      {boxes.map((b) => (
        <div
          key={b.id}
          className="gb-box"
          style={{
            left: pctX(b.x),
            top: pctY(b.y),
            width: pctX(b.w),
            height: pctY(b.h),
            ['--d' as string]: `${Math.round(120 + (b.x / BOARD_W) * 520)}ms`,
          }}
        >
          <span className="gb-label">{b.label}</span>
          {b.typed && (
            <span className="gb-typed" data-typing="false">
              <span
                className="gb-txt"
                ref={(el) => {
                  typedRefs.current[b.typed as TypedKey] = el;
                }}
              />
              <i className="gb-caret" />
            </span>
          )}
        </div>
      ))}

      {/* 2. Faixas pretas de título, em cascata de 80 ms */}
      {strips.map((s) => (
        <div
          key={s.id}
          className="gb-strip"
          style={{
            left: pctX(s.x),
            top: pctY(s.y),
            width: pctX(s.w),
            height: pctY(32),
            ['--i' as string]: s.order,
          }}
        >
          <span>{s.title}</span>
        </div>
      ))}
      <div
        className="gb-strip gb-strip--badge"
        style={{
          left: pctX(badge.x),
          top: pctY(badge.y),
          width: pctX(badge.w),
          height: pctY(badge.h),
          ['--i' as string]: strips.length,
        }}
      >
        <span>gcanvas</span>
      </div>

      {/* 4. Selo hexagonal */}
      <div className="gb-seal">
        <span>
          Pronto
          <br />
          para o
          <br />
          pitch
        </span>
      </div>
    </div>
  );
}
