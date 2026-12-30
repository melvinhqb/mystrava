// Déduit de la couleur principale toutes les variables CSS qui en dépendent, en thème clair et sombre.

import { DEFAULT_ACCENT } from './schema.ts';

type Rgb = [number, number, number];

const WHITE = '#FFFFFF';
const BLACK = '#000000';
const INK = '#1B1A19';
/** Fond des tuiles (`--tile`) de chaque thème, dans global.css. */
const TILE = { light: WHITE, dark: '#1D1B1A' };
/** Contrastes minimaux WCAG 2.1 AA : grands textes et éléments graphiques, puis petits textes. */
const MIN_CONTRAST = 3;
const MIN_TEXT_CONTRAST = 4.5;

const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

/** Mélange `color` avec une part `amount` (0 à 1) de `other`. */
function mix(color: string, other: string, amount: number): string {
  const [a, b] = [toRgb(color), toRgb(other)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Rapproche `color` de `towards` juste assez pour rester lisible sur `background`. */
function readable(color: string, background: string, towards: string, min = MIN_CONTRAST): string {
  let result = color;
  for (let amount = 0.05; contrast(result, background) < min && amount <= 1; amount += 0.05) {
    result = mix(color, towards, amount);
  }
  return result;
}

/** Texte posé sur la couleur principale : blanc, ou foncé si elle est trop claire. */
const onAccent = (accent: string) => (contrast(WHITE, accent) >= MIN_CONTRAST ? WHITE : INK);

function lightVars(accent: string) {
  return {
    '--accent': accent,
    '--accent-deep': mix(accent, BLACK, 0.15),
    '--accent-soft': mix(accent, WHITE, 0.87),
    '--accent-text': readable(accent, TILE.light, BLACK, MIN_TEXT_CONTRAST),
    '--on-accent': onAccent(accent),
    '--hero-start': mix(accent, WHITE, 0.12),
    '--heat-1': mix(accent, WHITE, 0.75),
    '--heat-2': mix(accent, WHITE, 0.48),
    '--heat-3': mix(accent, WHITE, 0.15),
    '--heat-4': mix(accent, BLACK, 0.2),
  };
}

function darkVars(chosen: string) {
  // Une couleur foncée disparaîtrait sur le fond sombre : elle est éclaircie.
  const accent = readable(chosen, TILE.dark, WHITE);
  return {
    '--accent': accent,
    '--accent-deep': mix(accent, BLACK, 0.15),
    '--accent-soft': mix(accent, TILE.dark, 0.82),
    '--accent-text': readable(accent, TILE.dark, WHITE, MIN_TEXT_CONTRAST),
    '--on-accent': onAccent(accent),
    '--hero-start': mix(accent, WHITE, 0.12),
    '--heat-1': mix(accent, TILE.dark, 0.7),
    '--heat-2': mix(accent, TILE.dark, 0.42),
    '--heat-3': mix(accent, TILE.dark, 0.12),
    '--heat-4': mix(accent, WHITE, 0.32),
  };
}

const block = (vars: Record<string, string>) => `:root:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;

/** CSS à ajouter à la page pour la couleur choisie ; vide pour celle d'origine, définie dans global.css. */
export function themeCss(accent: string): string {
  if (accent === DEFAULT_ACCENT) return '';
  // `:root:root` l'emporte sur `:root` de global.css, quel que soit l'ordre des feuilles de style.
  return `${block(lightVars(accent))}@media (prefers-color-scheme:dark){${block(darkVars(accent))}}`;
}
