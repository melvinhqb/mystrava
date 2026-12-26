import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Démo en ligne : après un `npm run sync` local, public/ contient de vraies données ; on ne les publie jamais. */
function excludeStravaData(): Plugin {
  let outDir = '';
  return {
    name: 'exclude-strava-data',
    apply: (_, { mode }) => mode === 'demo',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() { rmSync(resolve(outDir, 'data.json'), { force: true }); },
  };
}

// base relative : le site fonctionne quel que soit le sous-chemin GitHub Pages (/mystrava/…).
export default defineConfig({
  base: './',
  plugins: [react(), excludeStravaData()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
