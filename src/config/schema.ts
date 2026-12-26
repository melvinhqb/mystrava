// Format de mystrava.config.yml et vérification de son contenu.
// Sans dépendance au navigateur : utilisé par Vite, par le serveur de l'image Docker et par l'application.

import type { LatLng, Period } from '../types/strava.ts';
import { BLOCK_SIZES } from './blocks.ts';

export interface ConfigLayoutItem {
  block: keyof typeof BLOCK_SIZES;
  size?: string;
  options?: { center: LatLng; zoom: number };
}

export interface AppConfig {
  /** Les visiteurs peuvent réorganiser le tableau de bord dans leur navigateur. */
  customization: boolean;
  /** Période affichée à la première visite. */
  period: Period;
  theme: {
    /** Couleur principale, au format #RRGGBB. */
    accent: string;
  };
  /** Disposition par défaut ; null pour celle d'origine. */
  layout: ConfigLayoutItem[] | null;
}

export const DEFAULT_ACCENT = '#FC4C02';

export const DEFAULT_CONFIG: AppConfig = {
  customization: true,
  period: '365',
  theme: { accent: DEFAULT_ACCENT },
  layout: null,
};

const PERIODS: readonly Period[] = ['30', '90', '365', 'all'];
/** Limites du zoom de la carte (voir features/dashboard/lib/map.ts). */
const ZOOM = { min: 3, max: 17 };

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => typeof v === 'object' && v !== null && !Array.isArray(v);
const show = (v: unknown) => JSON.stringify(v) ?? String(v);

/**
 * Vérifie une configuration lue depuis le YAML et la complète avec les valeurs par défaut.
 * Lève une erreur qui liste tous les problèmes : une faute de frappe ne doit pas passer inaperçue.
 */
export function parseConfig(raw: unknown): AppConfig {
  const errors: string[] = [];
  const checkKeys = (value: Dict, allowed: string[], where: string) => {
    for (const key of Object.keys(value)) {
      if (!allowed.includes(key)) errors.push(`${where}${key} : option inconnue (attendu : ${allowed.join(', ')})`);
    }
  };

  const config: AppConfig = { ...DEFAULT_CONFIG, theme: { ...DEFAULT_CONFIG.theme } };
  const root = raw ?? {}; // fichier vide ou entièrement commenté
  if (!isDict(root)) throw new Error('Configuration invalide :\n  - le fichier doit contenir des options « clé: valeur »');
  checkKeys(root, ['customization', 'period', 'theme', 'layout'], '');

  if (root.customization !== undefined) {
    if (typeof root.customization === 'boolean') config.customization = root.customization;
    else errors.push(`customization : true ou false attendu, reçu ${show(root.customization)}`);
  }

  if (root.period !== undefined) {
    const period = PERIODS.find((p) => p === String(root.period));
    if (period) config.period = period;
    else errors.push(`period : ${PERIODS.join(', ')} attendu, reçu ${show(root.period)}`);
  }

  if (root.theme !== undefined) {
    if (!isDict(root.theme)) errors.push('theme : une liste d\'options est attendue, par exemple « accent »');
    else {
      checkKeys(root.theme, ['accent'], 'theme.');
      const { accent } = root.theme;
      if (typeof accent === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)) {
        config.theme.accent = (accent.length === 4 ? accent.replace(/[0-9a-f]/gi, '$&$&') : accent).toUpperCase();
      } else if (accent !== undefined) {
        errors.push(`theme.accent : couleur "#RRGGBB" attendue, guillemets compris (sinon YAML lit un commentaire), reçu ${show(accent)}`);
      }
    }
  }

  if (root.layout !== undefined && root.layout !== null) {
    if (!Array.isArray(root.layout)) errors.push('layout : une liste de blocs est attendue');
    else config.layout = parseItems(root.layout, errors, checkKeys);
  }

  if (errors.length) throw new Error(`Configuration invalide :\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  return config;
}

function parseItems(list: unknown[], errors: string[], checkKeys: (v: Dict, allowed: string[], where: string) => void) {
  const items: ConfigLayoutItem[] = [];
  const seen = new Set<string>();
  list.forEach((value, i) => {
    const where = `layout[${i + 1}]`;
    if (!isDict(value)) {
      errors.push(`${where} : « block: <nom> » attendu, reçu ${show(value)}`);
      return;
    }
    checkKeys(value, ['block', 'size', 'options'], `${where}.`);
    const { block, size, options } = value;
    if (typeof block !== 'string' || !Object.hasOwn(BLOCK_SIZES, block)) {
      errors.push(`${where}.block : bloc inconnu ${show(block)} (disponibles : ${Object.keys(BLOCK_SIZES).join(', ')})`);
      return;
    }
    if (seen.has(block)) errors.push(`${where}.block : « ${block} » est déjà dans la liste`);
    seen.add(block);
    const item: ConfigLayoutItem = { block: block as ConfigLayoutItem['block'] };

    if (size !== undefined) {
      const sizes: readonly string[] = BLOCK_SIZES[item.block];
      if (typeof size === 'string' && sizes.includes(size)) item.size = size;
      else errors.push(`${where}.size : « ${block} » accepte ${sizes.join(', ')}, reçu ${show(size)}`);
    }

    if (options !== undefined) {
      if (block !== 'map') errors.push(`${where}.options : « ${block} » n'a pas de réglages`);
      else {
        const view = parseMapOptions(options);
        if (view) item.options = view;
        else errors.push(`${where}.options : « center: [latitude, longitude] » et « zoom » (de ${ZOOM.min} à ${ZOOM.max}) attendus`);
      }
    }
    items.push(item);
  });
  return items;
}

function parseMapOptions(value: unknown): ConfigLayoutItem['options'] | null {
  if (!isDict(value) || Object.keys(value).some((k) => k !== 'center' && k !== 'zoom')) return null;
  const { center, zoom } = value;
  if (!Array.isArray(center) || center.length !== 2) return null;
  const [lat, lng] = center as unknown[];
  if (typeof lat !== 'number' || !(Math.abs(lat) <= 90) || typeof lng !== 'number' || !(Math.abs(lng) <= 180)) return null;
  if (!Number.isInteger(zoom) || (zoom as number) < ZOOM.min || (zoom as number) > ZOOM.max) return null;
  return { center: [lat, lng], zoom: zoom as number };
}
