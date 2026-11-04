import { Audio } from '@remotion/media';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { BoardScene } from './scenes/BoardScene';
import { ClosingScene } from './scenes/ClosingScene';
import { IdeaScene } from './scenes/IdeaScene';
import { LogoScene } from './scenes/LogoScene';
import { ScreensScene } from './scenes/ScreensScene';
import { TrailScene } from './scenes/TrailScene';
import { DUR, FROM, PAPER, TOTAL, LOOP_FRAMES, BOARD_DONE } from './theme';
import { PaperBg } from './ui';

export type MainProps = {
  /** Camada de áudio opcional (desligada por padrão: ver README, "Trilha"). */
  withAudio: boolean;
  /** Caminho dentro de public/. O arquivo não é versionado. */
  audioSrc: string;
};

export const mainDefaults: MainProps = { withAudio: false, audioSrc: 'audio/trilha.mp3' };

const AudioLayer = ({ src }: { src: string }) => (
  <Audio
    src={staticFile(src)}
    // ≈ -19 dB; fade in de 1 s e fade out de 1,5 s
    volume={(f) => 0.11 * Math.min(1, f / 30, Math.max(0, (TOTAL - f) / 45))}
  />
);

/** Vídeo completo (42 s, 1260 quadros a 30 fps). Funciona em 16:9 e 9:16: as cenas leem a proporção do canvas. */
export const Main = ({ withAudio, audioSrc }: MainProps) => (
  <AbsoluteFill className="vf-root" style={{ background: PAPER }}>
    <PaperBg />
    <Sequence from={FROM.logo} durationInFrames={DUR.logo} name="1 · Logo">
      <LogoScene />
    </Sequence>
    <Sequence from={FROM.board} durationInFrames={DUR.board} name="2 · Quadro">
      <BoardScene />
    </Sequence>
    <Sequence from={FROM.idea} durationInFrames={DUR.idea} name="3 · Perguntas">
      <IdeaScene />
    </Sequence>
    <Sequence from={FROM.trail} durationInFrames={DUR.trail} name="4 · Trilha">
      <TrailScene />
    </Sequence>
    <Sequence from={FROM.screens} durationInFrames={DUR.screens} name="5 · Telas">
      <ScreensScene />
    </Sequence>
    <Sequence from={FROM.closing} durationInFrames={DUR.closing} name="6 · Fechamento">
      <ClosingScene />
    </Sequence>
    {withAudio && <AudioLayer src={audioSrc} />}
  </AbsoluteFill>
);

/** Loop mudo de 8 s: só a cena 2, dissolvendo no fim para fechar sem corte. */
export const Loop = () => (
  <AbsoluteFill className="vf-root" style={{ background: PAPER }}>
    <PaperBg />
    <BoardScene loop />
  </AbsoluteFill>
);

/** Poster: quadro completo da cena 2. */
export const Poster = () => (
  <AbsoluteFill className="vf-root" style={{ background: PAPER }}>
    <PaperBg />
    <BoardScene frameOverride={BOARD_DONE + 5} />
  </AbsoluteFill>
);

export { LOOP_FRAMES };
