import { useCurrentFrame } from 'remotion';
import { LOGO_INNER, LOGO_OUTER } from '../logoPaths';
import { EASE_IO, beat, ramp } from '../theme';
import { useLayout } from '../ui';

/** Cena 1 (0–4 s): o hexágono se desenha em traço de tinta, ganha o gradiente original do logo, e entra "gcanvas.app". */
export const LogoScene = () => {
  const frame = useCurrentFrame();
  const { width, portrait } = useLayout();
  const markW = portrait ? 620 : 560;

  const draw = ramp(frame, [4, beat(3)], [0, 1], EASE_IO); // traço: batidas 0 a 3
  const fill = ramp(frame, [beat(3), beat(3) + 26], [0, 1]); // gradiente: a partir da batida 3
  const strokeOut = ramp(frame, [beat(3) + 14, beat(3) + 30], [1, 0]);
  const gold = ramp(frame, [beat(3) + 16, beat(3) + 32], [0, 1]);
  const textP = ramp(frame, [beat(4), beat(4) + 22], [0, 1]); // "gcanvas.app" na batida 4
  const push = ramp(frame, [0, 120], [1, 1.04], EASE_IO);
  const out = ramp(frame, [112, 120], [1, 0]);
  const fs = portrait ? 120 : 112;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: portrait ? 56 : 40,
        scale: push,
        opacity: out,
      }}
    >
      <svg width={markW} viewBox="130 50 1020 620" style={{ overflow: 'visible' }} role="img" aria-label="Logo G-Canvas">
        <defs>
          <linearGradient id="vf-brand" x1="0%" y1="0%" x2="100%" y2="100%">
            {/* O logo mantém as cores originais da marca. */}
            <stop offset="0%" stopColor="#ED1E5A" />
            <stop offset="50%" stopColor="#C4267E" />
            <stop offset="100%" stopColor="#9B2AA0" />
          </linearGradient>
        </defs>
        <g transform="translate(0,719) scale(0.1,-0.1)">
          <path
            d={LOGO_OUTER}
            fill="url(#vf-brand)"
            style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`, opacity: fill > 0 ? 1 : 0 }}
          />
          <path
            d={LOGO_OUTER}
            fill="none"
            stroke="#111111"
            strokeWidth={90}
            strokeLinejoin="miter"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            style={{ opacity: strokeOut }}
          />
          <path d={LOGO_INNER} fill="#FBB614" style={{ opacity: gold }} />
        </g>
      </svg>
      <div style={{ overflow: 'hidden', paddingBottom: '0.16em', marginBottom: '-0.16em' }}>
        <div
          className="vf-h"
          style={{ fontSize: fs, translate: `0 ${(1 - textP) * 105}%`, opacity: textP === 0 ? 0 : 1, letterSpacing: '-0.02em' }}
        >
          gcanvas.app
        </div>
      </div>
      <span style={{ display: 'none' }}>{width}</span>
    </div>
  );
};
