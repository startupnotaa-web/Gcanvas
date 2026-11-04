import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../theme';
import { Lines, useLayout } from '../ui';

/** Trilha de maturidade — mesmos nomes, períodos e tópicos da seção "Maturity" da landing. */
const STAGES = [
  { n: 1, name: 'Pré-incubação', period: '1º ao 4º semestre', topics: ['Sensibilização', 'Ideação', 'Colaboração'], at: 20 },
  { n: 2, name: 'Incubação', period: '5º ao 8º semestre', topics: ['Desenvolvimento', 'Inovação'], at: 100 },
  { n: 3, name: 'Aceleração', period: '9º, 10º e pós', topics: ['Investimento', 'Consolidação'], at: 180 },
] as const;

/** Cena 4 (20–28 s): a trilha se desenha; cada etapa acende numa batida (batidas 1, 5 e 9 da cena). */
export const TrailScene = () => {
  const frame = useCurrentFrame();
  const { portrait } = useLayout();

  // Progresso da linha: chega a cada nó exatamente na batida dele (easing por trecho).
  const p = interpolate(frame, [20, 100, 180], [0, 0.5, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const out = ramp(frame, [232, 240], [1, 0]);
  const pan = ramp(frame, [0, 240], [50, -50], (t) => t);

  const P = portrait
    ? { x0: 150, y0: 700, len: 640, node: 64 }
    : { x0: 240, y0: 540, len: 1320, node: 60 };

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <div style={{ position: 'absolute', left: portrait ? 80 : 120, top: portrait ? 250 : 90, width: portrait ? 920 : 1500 }}>
        <Lines
          lines={portrait ? ['Integrado à', 'matriz', 'curricular.'] : ['Integrado à', 'matriz curricular.']}
          start={6}
          size={84}
        />
      </div>

      <div style={{ position: 'absolute', inset: 0, translate: portrait ? '0 0' : `${pan}px 0` }}>
        {/* trilha (fundo) e preenchimento em gradiente original: é a barra de progresso */}
        {portrait ? (
          <>
            <div style={{ position: 'absolute', left: P.x0 - 4, top: P.y0, width: 8, height: P.len, background: 'var(--paper-3)' }} />
            <div style={{ position: 'absolute', left: P.x0 - 4, top: P.y0, width: 8, height: P.len * p, background: 'var(--gradient-brand)' }} />
          </>
        ) : (
          <>
            <div style={{ position: 'absolute', left: P.x0, top: P.y0 - 4, width: P.len, height: 8, background: 'var(--paper-3)' }} />
            <div style={{ position: 'absolute', left: P.x0, top: P.y0 - 4, width: P.len * p, height: 8, background: 'var(--gradient-brand)' }} />
          </>
        )}

        {STAGES.map((st, i) => {
          const f = (i / 2) * P.len;
          const cx = portrait ? P.x0 : P.x0 + f;
          const cy = portrait ? P.y0 + f : P.y0;
          const on = ramp(frame, [st.at, st.at + 14], [0, 1]);
          const t = ramp(frame, [st.at + 4, st.at + 26], [0, 1], EASE);
          return (
            <div key={st.n}>
              <div
                className="vf-hexmark"
                style={{
                  position: 'absolute',
                  left: cx - P.node / 2,
                  top: cy - P.node / 2,
                  width: P.node,
                  height: P.node,
                  background: 'var(--paper-3)',
                }}
              />
              <div
                className="vf-hexmark"
                style={{
                  position: 'absolute',
                  left: cx - P.node / 2,
                  top: cy - P.node / 2,
                  width: P.node,
                  height: P.node,
                  background: 'var(--ink)',
                  opacity: on,
                  scale: String(0.8 + 0.2 * on),
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--paper)',
                  font: '800 28px/1 var(--font-display)',
                }}
              >
                {st.n}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: portrait ? cx + 80 : cx - P.node / 2,
                  top: portrait ? cy - 40 : cy + 70,
                  width: portrait ? 800 : 620,
                  opacity: t,
                  translate: `0 ${(1 - t) * 24}px`,
                }}
              >
                <div className="vf-h" style={{ fontSize: portrait ? 60 : 50 }}>
                  {st.name}
                </div>
                <div className="vf-label" style={{ marginTop: 14, fontSize: portrait ? 28 : 24 }}>
                  {st.period}
                </div>
                <ul className="vf-chip-list" style={{ marginTop: 22, display: 'grid', gap: 10, font: `500 ${portrait ? 32 : 30}px/1.3 var(--font-mono)`, color: 'var(--ink)' }}>
                  {st.topics.map((tp) => (
                    <li key={tp}>{tp}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
