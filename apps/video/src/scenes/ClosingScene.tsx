import { useCurrentFrame } from 'remotion';
import { LOGO_INNER, LOGO_OUTER } from '../logoPaths';
import { EASE, ramp } from '../theme';
import { Fade, Lines, useLayout } from '../ui';

const Mark = ({ size }: { size: number }) => (
  <svg width={size} viewBox="130 50 1020 620" aria-hidden="true" style={{ overflow: 'visible' }}>
    <defs>
      <linearGradient id="vf-brand-2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ED1E5A" />
        <stop offset="50%" stopColor="#C4267E" />
        <stop offset="100%" stopColor="#9B2AA0" />
      </linearGradient>
    </defs>
    <g transform="translate(0,719) scale(0.1,-0.1)">
      <path d={LOGO_OUTER} fill="url(#vf-brand-2)" />
      <path d={LOGO_INNER} fill="#FBB614" />
    </g>
  </svg>
);

/** Cena 6 (36–42 s): a tagline (só aqui), a atribuição da metodologia e a assinatura. Termina em repouso. */
export const ClosingScene = () => {
  const frame = useCurrentFrame();
  const { portrait } = useLayout();
  const mark = ramp(frame, [36, 66], [0, 1], EASE);

  const tag = portrait ? ['Da ideia', 'ao pitch.'] : ['Da ideia ao pitch.'];
  const size = portrait ? 140 : 118;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: portrait ? 64 : 52,
        textAlign: 'center',
        paddingBottom: portrait ? 260 : 0,
      }}
    >
      <div style={{ position: 'relative' }}>
        {/* marca-texto dourado: só preenchimento, nunca texto */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: -10,
            right: -10,
            bottom: size * 0.06,
            height: size * 0.17,
            background: 'var(--gold)',
            transformOrigin: 'left',
            scale: `${mark} 1`,
          }}
        />
        <Lines lines={tag} start={8} size={size} gradientFrom={0} style={{ position: 'relative' }} />
      </div>

      <Fade from={72} to={92} style={{ font: `500 ${portrait ? 40 : 36}px/1.5 var(--font-mono)`, color: 'var(--ink-2)' }}>
        <div>Metodologia de Jó Santos da Silva,</div>
        <div>Mestre em Administração</div>
      </Fade>

      <Fade from={108} to={128} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <Mark size={portrait ? 130 : 110} />
        <span className="vf-h" style={{ fontSize: portrait ? 76 : 64, letterSpacing: '-0.02em' }}>
          gcanvas.app
        </span>
      </Fade>
    </div>
  );
};
