import { defineConfig } from 'vite';

// The site is deployed to GitHub Pages as a *project* page served from
// https://<owner>.github.io/<repo>/, so production assets must be served from
// that sub-path. Local dev/preview stays at the root ('/').
const REPO_BASE = '/cursor-test/';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? REPO_BASE : '/',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
  },
}));
