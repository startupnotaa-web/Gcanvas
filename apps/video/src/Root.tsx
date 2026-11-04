import './fonts';
import '../../web/src/styles/tokens-light.css';
import './video.css';
import { Composition, Still } from 'remotion';
import { Loop, Main, Poster, mainDefaults } from './Main';
import { FPS, LOOP_FRAMES, TOTAL } from './theme';

export const RemotionRoot = () => (
  <>
    <Composition id="Main16x9" component={Main} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} defaultProps={mainDefaults} />
    <Composition id="Main9x16" component={Main} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} defaultProps={mainDefaults} />
    <Composition id="Loop" component={Loop} width={1920} height={1080} fps={FPS} durationInFrames={LOOP_FRAMES} />
    <Still id="Poster" component={Poster} width={1920} height={1080} />
  </>
);
