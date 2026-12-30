import { readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { injectConfig, loadConfig, START } from './scripts/config.ts';

/** Fichier de configuration ; MYSTRAVA_CONFIG permet d'en utiliser un autre, hors du dépôt par exemple. */
const CONFIG_FILE = resolve(process.env.MYSTRAVA_CONFIG || 'mystrava.config.yml');

/** Inscrit la configuration dans index.html ; en dev, recharge la page quand le fichier change. */
function appConfig(): Plugin {
  return {
    name: 'app-config',
    transformIndexHtml: {
      order: 'post',
      // Storybook réutilise cette configuration Vite avec sa propre page, sans repères : elle n'est pas modifiée.
      handler: (html) => html.includes(START)
        ? injectConfig(html, loadConfig(CONFIG_FILE), readFileSync('public/favicon.svg', 'utf8'))
        : html,
    },
    configureServer(server) {
      server.watcher.add(CONFIG_FILE);
      server.watcher.on('all', (_, file) => { if (resolve(file) === CONFIG_FILE) server.ws.send({ type: 'full-reload' }); });
    },
  };
}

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

// Adresse publique du site, pour les aperçus de liens (index.html). Sans elle, les adresses restent relatives.
process.env.VITE_SITE_URL = (process.env.VITE_SITE_URL ?? '').replace(/\/+$/, '');

// base relative : le site fonctionne quel que soit le sous-chemin.
export default defineConfig({
  base: './',
  plugins: [react(), appConfig(), excludeStravaData()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
