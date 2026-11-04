import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Mesmas fontes locais da landing (cópia de apps/web/public/fonts).
loadFont({ family: 'Syne', url: staticFile('fonts/syne-normal-400-800.woff2'), weight: '400 800' });
for (const w of ['400', '500', '600', '700']) {
  loadFont({ family: 'IBM Plex Mono', url: staticFile(`fonts/ibm-plex-mono-normal-${w}.woff2`), weight: w });
}
