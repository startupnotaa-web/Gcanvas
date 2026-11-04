import { Easing, interpolate } from 'remotion';

export const FPS = 30;
export const BPM = 90;
/** 90 BPM a 30 fps = 20 quadros por batida (compasso 4/4 = 80 quadros). */
export const BEAT = (FPS * 60) / BPM;
export const beat = (n: number) => Math.round(n * BEAT);

/** Único easing de entrada da marca (docs/design-system.md): sem overshoot. */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
/** Movimentos de câmera: suave nas duas pontas. */
export const EASE_IO = Easing.bezier(0.45, 0, 0.2, 1);

/** Duração (em quadros) de cada cena. Soma = 1260 = 42 s. */
export const DUR = { logo: 120, board: 240, idea: 240, trail: 240, screens: 240, closing: 180 } as const;
export const FROM = {
  logo: 0,
  board: DUR.logo,
  idea: DUR.logo + DUR.board,
  trail: DUR.logo + DUR.board + DUR.idea,
  screens: DUR.logo + DUR.board + DUR.idea + DUR.trail,
  closing: DUR.logo + DUR.board + DUR.idea + DUR.trail + DUR.screens,
} as const;
export const TOTAL = FROM.closing + DUR.closing; // 1260
export const LOOP_FRAMES = DUR.board; // 240 = 8 s
/** Quadro em que o quadro G-Canvas está completo e em repouso (cena 2). */
export const BOARD_DONE = 200;

/** interpolate com clamp nas duas pontas. */
export const ramp = (
  frame: number,
  [f0, f1]: [number, number],
  [v0, v1]: [number, number],
  easing: (t: number) => number = EASE,
) =>
  interpolate(frame, [f0, f1], [v0, v1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

export const INK = '#111111';
export const PAPER = '#F7F5F0';
