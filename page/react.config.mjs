import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const directory = fileURLToPath(new URL('./', import.meta.url));

// A versão paralela tem entrada e porta próprias. O build sai dentro de page.
export default defineConfig({
  root: fileURLToPath(new URL('./react/', import.meta.url)),
  plugins: [react()],
  publicDir: false,
  cacheDir: fileURLToPath(new URL('./.cache/react-vite/', import.meta.url)),
  server: { host: '127.0.0.1', port: 5181, strictPort: true, fs: { allow: [directory] } },
  build: { outDir: fileURLToPath(new URL('./dist/react/', import.meta.url)), emptyOutDir: true },
});
