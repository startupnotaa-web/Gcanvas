import { useCurrentFrame } from 'remotion';
import { ScreenFrame, ideacaoModule, PROJECT_NAME } from '../../../web/src/pages/landing/screens';
import { EASE, EASE_IO, ramp } from '../theme';
import { Lines, useLayout } from '../ui';
import { BOARD_LAYOUT, CameraBoard, Caption } from './BoardScene';

const FOCUS = { fx: 152, fy: 101 }; // centro da caixa "Ideia" no espaço do quadro (1000×700)

/** Digitação por quadro: caracteres/quadro, a partir de `start`. */
const typedCount = (frame: number, start: number, rate: number, len: number) =>
  Math.min(len, Math.max(0, Math.floor((frame - start) * rate) + (frame >= start ? 1 : 0)));

/**
 * Cena 3 (12–20 s): a câmera avança até a caixa "Ideia" e corta por correspondência para o campo da tela de Ideação.
 * Só usa o texto do ModuleScreen (valor do campo + linha "Aprofundar:"). Nada de chat nem de mentor respondendo.
 */
export const IdeaScene = () => {
  const frame = useCurrentFrame();
  const { portrait, height } = useLayout();
  const L = portrait ? BOARD_LAYOUT.portrait : BOARD_LAYOUT.landscape;
  const field = ideacaoModule.fields[0];

  // — Câmera sobre o quadro (já completo): foco na caixa "Ideia"
  const k = ramp(frame, [0, 54], [0, 1], EASE_IO);
  const s = 1 + k * (portrait ? 1.8 : 2.0);
  const natX = L.cx - L.w / 2 + (FOCUS.fx / 1000) * L.w;
  const natY = L.cy - (L.w * 0.7) / 2 + (FOCUS.fy / 700) * L.w * 0.7;
  const target = portrait ? { x: 540, y: 1000 } : { x: 1300, y: 690 };
  // Com o quadro em escala 1 (cena 2 termina em repouso), anchor = posição natural do foco: transformação identidade.
  const ax = natX + (target.x - natX) * k;
  const ay = natY + (target.y - natY) * k;
  const boardOpacity = ramp(frame, [36, 54], [1, 0]);
  const captionOut = ramp(frame, [0, 12], [1, 0]);

  // — Tela de Ideação
  const scr = ramp(frame, [42, 60], [0, 1]);
  const kScreen = portrait ? 1.17 : 1.26;
  const sx = portrait ? 540 : 1300;
  const sy = portrait ? 1080 : 540;
  const drift = ramp(frame, [60, 240], [1, 1.035], EASE_IO);

  const typeStart = 66;
  const n = typedCount(frame, typeStart, 1.7, field.value.length);
  const typing = n > 0 && n < field.value.length;
  const typedEnd = typeStart + Math.ceil(field.value.length / 1.7);
  const deepen = ramp(frame, [150, 170], [0, 1]);
  const mark = ramp(frame, [156, 180], [0, 1]);
  const caretBlink = Math.floor(frame / 8) % 2 === 0;
  const pct = Math.round(ideacaoModule.pct * ramp(frame, [typeStart, typedEnd], [0, 1], (t) => t));
  const out = ramp(frame, [232, 240], [1, 0]);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <div style={{ position: 'absolute', inset: 0, opacity: boardOpacity }}>
        <CameraBoard s={s} fx={FOCUS.fx} fy={FOCUS.fy} ax={ax} ay={ay} boardFrame={999} w={L.w} cx={L.cx} cy={L.cy} />
      </div>
      <div style={{ opacity: captionOut }}>
        <Caption frame={999} portrait={portrait} base={-200} />
      </div>

      {/* Legenda da cena 3 */}
      {portrait ? (
        <div style={{ position: 'absolute', left: 80, top: 250, width: 920 }}>
          <Lines lines={['Perguntas que', 'fazem o aluno', 'pensar.']} start={138} size={76} />
        </div>
      ) : (
        <div style={{ position: 'absolute', left: 80, top: 310, width: 620 }}>
          <Lines lines={['Perguntas que', 'fazem o aluno', 'pensar.']} start={138} size={50} />
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: sx - 410,
          top: 0,
          width: 820,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          opacity: scr,
          scale: String((1.05 - 0.05 * ramp(frame, [42, 60], [0, 1], EASE)) * drift),
          transformOrigin: 'center',
          translate: `0 ${sy - height / 2}px`,
        }}
      >
        <div style={{ width: 820, scale: String(kScreen), transformOrigin: 'center' }}>
          <ScreenFrame project={PROJECT_NAME} path={ideacaoModule.path} label={`Tela do módulo ${ideacaoModule.name} com o campo "${field.label}" preenchido e a pergunta de aprofundamento do app.`}>
            <div className="sc-head">
              <div>
                <h4 className="sc-title">{ideacaoModule.name}</h4>
                <p className="sc-meta">Framework: {ideacaoModule.framework}</p>
              </div>
              <div className="sc-pct">
                <span>{pct}%</span>
                <div className="sc-track">
                  <div className="sc-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
            <p className="sc-banner">{ideacaoModule.banner}</p>
            <div className="sc-field">
              <p className="sc-label">{field.label}</p>
              <p className="sc-hint">{field.hint}</p>
              <p className="sc-value">
                {field.value.slice(0, n)}
                {(typing || (n === field.value.length && frame < 150 && caretBlink)) && <i className="gb-caret" />}
                <span style={{ opacity: 0 }}>{field.value.slice(n)}</span>
              </p>
              <p
                className="sc-deepen"
                style={{ opacity: deepen, translate: `0 ${(1 - deepen) * 14}px`, position: 'relative' }}
              >
                <span style={{ position: 'relative', display: 'inline-block' }}>
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: -3,
                      right: -3,
                      bottom: 1,
                      height: '42%',
                      background: 'var(--gold)',
                      transformOrigin: 'left',
                      scale: `${mark} 1`,
                    }}
                  />
                  <strong style={{ position: 'relative' }}>Aprofundar:</strong>
                </span>{' '}
                {field.deepen}
              </p>
            </div>
          </ScreenFrame>
        </div>
      </div>
    </div>
  );
};
