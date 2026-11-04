import { useCurrentFrame } from 'remotion';
import { Board } from '../Board';
import { EASE_IO, LOOP_FRAMES, ramp } from '../theme';
import { Flag, Lines, useLayout } from '../ui';

export const BOARD_LAYOUT = {
  landscape: { w: 1180, cx: 1250, cy: 540 },
  portrait: { w: 1000, cx: 540, cy: 1110 },
} as const;

/** Câmera da cena 2. `fx`,`fy` = ponto de foco no espaço do quadro (1000×700). */
export const boardCamera = (frame: number, portrait: boolean) => {
  if (portrait) {
    // 9:16: panorâmica no zoom 1,6 sobre as colunas 1 e 2; recua para o quadro inteiro no fim.
    return {
      s: ramp(frame, [150, 200], [1.6, 1], EASE_IO),
      fx: ramp(frame, [150, 200], [340, 500], EASE_IO),
      fy: 350,
    };
  }
  return { s: ramp(frame, [0, 150], [1.06, 1], EASE_IO), fx: 500, fy: 350 };
};

/** Aplica a câmera: o ponto (fx,fy) do quadro fica em (ax,ay) da tela, com escala s. */
export const CameraBoard = ({
  s,
  fx,
  fy,
  ax,
  ay,
  boardFrame,
  w,
  cx,
  cy,
}: {
  s: number;
  fx: number;
  fy: number;
  ax: number;
  ay: number;
  boardFrame: number;
  w: number;
  cx: number;
  cy: number;
}) => {
  const h = (w * 700) / 1000;
  const left = cx - w / 2;
  const top = cy - h / 2;
  const fpx = (fx / 1000) * w;
  const fpy = (fy / 700) * h;
  const tx = ax - left - fpx;
  const ty = ay - top - fpy;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: w,
        height: h,
        transformOrigin: `${fpx}px ${fpy}px`,
        translate: `${tx}px ${ty}px`,
        scale: s,
      }}
    >
      <Board frame={boardFrame} width={w} />
    </div>
  );
};

/**
 * Cena 2 (4–12 s): o quadro se monta. Também é o loop de 8 s (`loop`: dissolve no fim para fechar sem corte)
 * e o poster (`frameOverride`).
 */
export const BoardScene = ({ loop = false, frameOverride }: { loop?: boolean; frameOverride?: number }) => {
  const own = useCurrentFrame();
  const frame = frameOverride ?? own;
  const { portrait } = useLayout();
  const L = portrait ? BOARD_LAYOUT.portrait : BOARD_LAYOUT.landscape;
  const cam = boardCamera(frame, portrait);
  const dissolve = loop ? ramp(frame, [LOOP_FRAMES - 18, LOOP_FRAMES - 2], [1, 0]) : 1;
  // O foco do quadro fica na posição natural do ponto-foco para que a câmera só escale/desloque o recorte.
  const natural = (fx: number, fy: number) => ({
    x: L.cx - L.w / 2 + (fx / 1000) * L.w,
    y: L.cy - (L.w * 0.7) / 2 + (fy / 700) * L.w * 0.7,
  });
  const nat = natural(portrait ? 500 : cam.fx, cam.fy);
  const anchorX = portrait ? L.cx : nat.x;
  const anchorY = portrait ? L.cy : nat.y;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dissolve }}>
      <CameraBoard s={cam.s} fx={cam.fx} fy={cam.fy} ax={anchorX} ay={anchorY} boardFrame={frame} w={L.w} cx={L.cx} cy={L.cy} />
      <Caption frame={frame} portrait={portrait} />
    </div>
  );
};

/** `base` = quadro de entrada das linhas; valor negativo = já assentadas (usado ao entrar na cena 3). */
const Caption = ({ frame, portrait, base = 36 }: { frame: number; portrait: boolean; base?: number }) => {
  if (portrait) {
    return (
      <div style={{ position: 'absolute', left: 80, top: 250, width: 920 }}>
        <Lines lines={['Estruture a', 'ideia em', 'um quadro.']} start={base} size={76} />
        <div style={{ marginTop: 24, opacity: ramp(frame, [64, 78], [0, 1]) }}>
          <Flag />
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', left: 80, top: 330, width: 540 }}>
      <Lines lines={['Estruture', 'a ideia em', 'um quadro.']} start={base} size={58} />
      <div style={{ marginTop: 36, opacity: ramp(frame, [64, 78], [0, 1]) }}>
        <Flag />
      </div>
    </div>
  );
};

export { Caption };
