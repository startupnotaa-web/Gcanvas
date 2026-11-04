import type { ReactNode } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
import { DiagnosticScreen, ModuleScreen, PitchScreen, avaliacaoModule } from '../../../web/src/pages/landing/screens';
import { EASE, EASE_IO, ramp } from '../theme';
import { Lines, useLayout } from '../ui';

const SHOT = 80; // 4 batidas por tela
const OVERLAP = 10;

type ShotProps = {
  lines: string[];
  last?: boolean;
  children: ReactNode;
};

/** Uma tela do app (réplica em HTML) com recorte de entrada, inclinação 2.5D leve e um empurrão lento. */
const Shot = ({ lines, last, children }: ShotProps) => {
  const frame = useCurrentFrame();
  const { portrait, height } = useLayout();
  const k = portrait ? 1.17 : 1.29;
  // Centro da tela: à direita da legenda em 16:9; na metade inferior em 9:16.
  const cx = portrait ? 540 : 1290;
  const cy = portrait ? 1100 : 540;

  const enter = ramp(frame, [0, 18], [0, 1], EASE);
  const exit = last ? 1 : ramp(frame, [SHOT, SHOT + OVERLAP], [1, 0]);
  const tilt = ramp(frame, [0, 40], [-5, -1.2], EASE_IO);
  const push = ramp(frame, [0, SHOT + OVERLAP], [1, 1.035], (t) => t);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: exit }}>
      <div style={{ position: 'absolute', left: 80, top: portrait ? 250 : 330, width: portrait ? 920 : 640 }}>
        <Lines lines={lines} start={4} size={portrait ? 68 : 44} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: cx - 410,
          top: 0,
          width: 820,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          translate: `0 ${cy - height / 2}px`,
          perspective: 2600,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 820,
            scale: String(k),
            transformOrigin: 'center',
            transform: `rotateY(${tilt}deg) scale(${push})`,
          }}
        >
          {/* sombra deslocada: o "fundo" do paralaxe, com o mesmo recorte chanfrado da tela */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'var(--paper-3)',
              clipPath: 'var(--clip-md)',
              translate: `${10 + (1 - enter) * 28}px ${10 + (1 - enter) * 14}px`,
              opacity: enter,
            }}
          />
          <div style={{ position: 'relative', clipPath: `inset(${(1 - enter) * 100}% 0 0 0)`, translate: `0 ${(1 - enter) * 40}px` }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Cena 5 (28–36 s): três telas reais do app, 4 batidas cada. Cortes nas batidas 42, 46 e 50 do vídeo. */
export const ScreensScene = () => {
  const frame = useCurrentFrame();
  const out = ramp(frame, [232, 240], [1, 0]);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <Sequence from={0} durationInFrames={SHOT + OVERLAP} name="Módulo G-Canvas">
        <Shot lines={['Módulos guiados', 'do G-Canvas.']}>
          <ModuleScreen data={avaliacaoModule} />
        </Shot>
      </Sequence>
      <Sequence from={SHOT} durationInFrames={SHOT + OVERLAP} name="Diagnóstico">
        <Shot lines={['Diagnóstico com', 'alertas e', 'recomendações.']}>
          <DiagnosticScreen />
        </Shot>
      </Sequence>
      <Sequence from={SHOT * 2} durationInFrames={SHOT} name="Pitch">
        <Shot lines={['Pitch deck', 'gerado, com', 'pitch score.']} last>
          <PitchScreen />
        </Shot>
      </Sequence>
    </div>
  );
};
