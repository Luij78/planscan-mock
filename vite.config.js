import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Output goes to "site" (NOT dist/build/out) so a local build survives box replacement; it is also rebuildable from src.
// GitHub Pages serves the app at /planscan-mock/, so base must match that subpath.
export default defineConfig({
  plugins: [react()],
  base: '/planscan-mock/',
  build: { outDir: 'site', emptyOutDir: true },
  preview: { allowedHosts: true },
  server: { allowedHosts: true },
});
