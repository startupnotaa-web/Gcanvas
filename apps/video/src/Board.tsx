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
} from '../../web/src/pages/landing/boardData';
import { ramp } from './theme';

const pctX = (v: number) => `${(v / BOARD_W) * 100}%`;
const pctY = (v: number) => `${(v / BOARD_H) * 100}%`;
const boxPath = ({ x, y, w, h }: Box, c = BOX_CHAMFER) =>
  `M${x + c} ${y}H${x + w}V${y + h - c}L${x + w - c} ${y + h}H${x}V${y + c}Z`;

/** Linha do tempo da montagem (quadros locais da cena 2; 90 BPM = 20 quadros por batida). */
export const BOARD_TIMING = {
  strokeStart: 4,
  strokeSpan: 52, // atraso extra proporcional a x
  strokeDur: 24,
  stripStart: 40,
  stripStagger: 3,
  stripDur: 14,
  typed: {
    ideia: { start: 100, rate: 1.1 },
    forcas: { start: 128, rate: 1.0 },
    missao: { start: 150, rate: 1.0 },
    faturamento: { start: 170, rate: 1.0 },
  } satisfies Record<TypedKey, { start: number; rate: number }>,
} as const;

const strokeDelay = (x: number) => Math.round(BOARD_TIMING.strokeStart + (x / BOARD_W) * BOARD_TIMING.strokeSpan);

/**
 * O quadro G-Canvas do hero da landing, mas como função pura do quadro atual
 * (sem relógio nem IntersectionObserver). Geometria e textos vêm de boardData.ts.
 * Sem o selo "Pronto para o pitch": a tagline só aparece na cena 6.
 */
export const Board = ({ frame, width }: { frame: number; width: number }) => {
  const T = BOARD_TIMING;
  return (
    <div className="gb" style={{ width }}>
      {frames.map((f, i) => (
        <div
          key={f.id}
          className="gb-frame"
          style={{
            left: pctX(f.x),
            top: pctY(f.y),
            width: pctX(f.w),
            height: pctY(f.h),
            opacity: ramp(frame, [i * 2, i * 2 + 16], [0, 1]),
          }}
        />
      ))}

      <svg className="gb-svg" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} aria-hidden="true">
        {boxes.map((b) => {
          const d = strokeDelay(b.x);
          return (
            <path
              key={b.id}
              className="gb-stroke"
              d={boxPath(b)}
              pathLength={1}
              style={{ strokeDashoffset: 1 - ramp(frame, [d, d + T.strokeDur], [0, 1]) }}
            />
          );
        })}
        {crossLines.map(([x1, y1, x2, y2], i) => {
          const d = strokeDelay(x1);
          return (
            <path
              key={i}
              className="gb-stroke"
              d={`M${x1} ${y1}L${x2} ${y2}`}
              pathLength={1}
              style={{ strokeDashoffset: 1 - ramp(frame, [d, d + T.strokeDur], [0, 1]) }}
            />
          );
        })}
      </svg>

      {boxes.map((b) => {
        const d = strokeDelay(b.x) + 12;
        const k = b.typed;
        const full = k ? exampleProject.typed[k] : '';
        const n = k ? Math.min(full.length, Math.max(0, Math.floor((frame - T.typed[k].start) * T.typed[k].rate) + (frame >= T.typed[k].start ? 1 : 0))) : 0;
        const typing = k !== undefined && n > 0 && n < full.length;
        return (
          <div
            key={b.id}
            className="gb-box"
            style={{
              left: pctX(b.x),
              top: pctY(b.y),
              width: pctX(b.w),
              height: pctY(b.h),
              opacity: ramp(frame, [d, d + 10], [0, 1]),
            }}
          >
            <span className="gb-label">{b.label}</span>
            {k && (
              <span className="gb-typed">
                {full.slice(0, n)}
                {typing && <i className="gb-caret" />}
              </span>
            )}
          </div>
        );
      })}

      {[...strips, { id: 'badge', title: 'G-Canvas', ...badge, h: badge.h, order: strips.length }].map((s) => {
        const start = T.stripStart + s.order * T.stripStagger;
        const p = ramp(frame, [start, start + T.stripDur], [0, 1]);
        const h = 'h' in s ? (s as { h: number }).h : 32;
        return (
          <div
            key={s.id}
            className="gb-strip"
            style={{
              left: pctX(s.x),
              top: pctY(s.y),
              width: pctX(s.w),
              height: pctY(h),
              opacity: p,
              translate: `0 ${(1 - p) * -70}%`,
            }}
          >
            <span>{s.title}</span>
          </div>
        );
      })}
    </div>
  );
};

export { BOARD_H, BOARD_W };
