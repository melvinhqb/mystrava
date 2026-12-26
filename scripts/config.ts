// Lit mystrava.config.yml, le vérifie et l'inscrit dans index.html : la bonne disposition et la bonne couleur
// s'affichent dès le premier rendu, sans requête ni lecteur YAML dans le navigateur.
// Utilisé par Vite (dev et build) et par le serveur de l'image Docker.

import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { DEFAULT_ACCENT, parseConfig, type AppConfig } from '../src/config/schema.ts';
import { themeCss } from '../src/config/theme.ts';

/** Configuration du fichier `path` ; celle d'origine s'il n'existe pas. */
export function loadConfig(path: string): AppConfig {
  if (!existsSync(path)) {
    if (process.env.MYSTRAVA_CONFIG) throw new Error(`Fichier de configuration introuvable : ${path}`);
    return parseConfig(undefined);
  }
  try {
    return parseConfig(parse(readFileSync(path, 'utf8')));
  } catch (err) {
    throw new Error(`${path} — ${(err as Error).message}`, { cause: err });
  }
}

export const START = '<!-- app-config -->';
const END = '<!-- /app-config -->';

/** Remplace le bloc de configuration de `html`. Peut être appliqué plusieurs fois à la même page. */
export function injectConfig(html: string, config: AppConfig, favicon: string): string {
  const from = html.indexOf(START);
  const to = html.indexOf(END);
  if (from < 0 || to < from) throw new Error('index.html : repères « app-config » introuvables.');
  const { accent } = config.theme;
  const icon = accent === DEFAULT_ACCENT
    ? './favicon.svg'
    : `data:image/svg+xml,${encodeURIComponent(favicon.replaceAll(DEFAULT_ACCENT, accent))}`;
  const css = themeCss(accent);
  const lines = [
    START,
    `<meta name="theme-color" content="${accent}">`,
    `<link rel="icon" href="${icon}" type="image/svg+xml">`,
    ...(css ? [`<style>${css}</style>`] : []),
    // « < » échappé : le contenu ne peut pas fermer la balise.
    `<script type="application/json" id="app-config">${JSON.stringify(config).replaceAll('<', '\\u003c')}</script>`,
    END,
  ];
  return html.slice(0, from) + lines.join('\n  ') + html.slice(to + END.length);
}
