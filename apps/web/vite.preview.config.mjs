import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const deployment = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const appPaths = new RegExp(`^${deployment.routes.find((route) => route.dest === '/app-shell.html').src}$`);

export default defineConfig({
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:3333',
      '/_next/image': {
        target: 'https://rbp-genai-template.vercel.app',
        changeOrigin: true,
      },
    },
  },
  plugins: [{
    name: 'gcanvas-production-preview',
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const { pathname, search } = new URL(request.url, 'http://localhost');
        if (appPaths.test(pathname)) request.url = '/app-shell.html' + search;
        next();
      });
    },
  }],
});
