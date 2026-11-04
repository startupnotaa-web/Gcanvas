import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, ramp } from './theme';

export const useLayout = () => {
  const { width, height } = useVideoConfig();
  return { width, height, portrait: height > width };
};

/** Papel: fundo + granulação muito leve (determinística: seed fixa). */
export const PaperBg = () => (
  <AbsoluteFill style={{ background: 'var(--paper)' }}>
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'multiply' }}>
      <filter id="vf-paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.55 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#vf-paper)" />
    </svg>
  </AbsoluteFill>
);

/** Linhas de título que sobem de dentro de uma máscara, em cascata (80 ms ≈ 3 quadros). */
export const Lines = ({
  lines,
  start,
  size,
  stagger = 3,
  dur = 22,
  className = '',
  style,
  exitAt,
  gradientFrom,
}: {
  lines: string[];
  start: number;
  size: number;
  stagger?: number;
  dur?: number;
  className?: string;
  style?: CSSProperties;
  /** Quadro em que a saída (fade rápido) começa. */
  exitAt?: number;
  /** Índice da primeira linha com texto em gradiente. */
  gradientFrom?: number;
}) => {
  const frame = useCurrentFrame();
  const out = exitAt === undefined ? 1 : ramp(frame, [exitAt, exitAt + 8], [1, 0]);
  return (
    <h2 className={`vf-h ${className}`} style={{ fontSize: size, opacity: out, ...style }}>
      {lines.map((l, i) => {
        const p = ramp(frame, [start + i * stagger, start + i * stagger + dur], [0, 1], EASE);
        return (
          <span className="vf-line" key={l}>
            <span
              className={gradientFrom !== undefined && i >= gradientFrom ? 'vf-grad' : undefined}
              style={{ transform: `translateY(${(1 - p) * 105}%)`, opacity: p === 0 ? 0 : 1 }}
            >
              {l}
            </span>
          </span>
        );
      })}
    </h2>
  );
};

export const Fade = ({
  children,
  from,
  to = from + 14,
  style,
  rise = 16,
}: {
  children: ReactNode;
  from: number;
  to?: number;
  style?: CSSProperties;
  rise?: number;
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, [from, to], [0, 1]);
  return <div style={{ opacity: p, translate: `0 ${(1 - p) * rise}px`, ...style }}>{children}</div>;
};

export const Flag = ({ children = 'Exemplo ilustrativo', style }: { children?: ReactNode; style?: CSSProperties }) => (
  <span className="vf-flag" style={style}>
    {children}
  </span>
);
