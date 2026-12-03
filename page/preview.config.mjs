import { fileURLToPath } from 'node:url';
import { editableCopy } from './conteudo-preview.mjs';

export default {
  root: fileURLToPath(new URL('../', import.meta.url)),
  build: { outDir: 'page', emptyOutDir: false },
  plugins: [editableCopy()],
  preview: {
    host: '127.0.0.1',
    port: 5180,
    strictPort: true,
    proxy: {
      '/_next/image': {
        target: 'https://rbp-genai-template.vercel.app',
        changeOrigin: true,
      },
    },
  },
};
