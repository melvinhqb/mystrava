import { DEFAULT_CONFIG, type AppConfig } from './schema';

export type { AppConfig } from './schema';

/** Configuration inscrite dans la page au build ou par le serveur (scripts/config.ts) ; celle d'origine sinon (Storybook). */
export function readConfig(): AppConfig {
  const json = document.getElementById('app-config')?.textContent;
  return json ? (JSON.parse(json) as AppConfig) : DEFAULT_CONFIG;
}
