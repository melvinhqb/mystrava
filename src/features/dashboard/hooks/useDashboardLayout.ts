import { useCallback, useMemo, useState } from 'react';
import type { AppConfig } from '@/config';
import { defaultLayout, parseLayout, type DashboardLayout } from '../layout';

const KEY = 'running.layout';

/**
 * Disposition personnalisée, mémorisée dans localStorage.
 * Sans sauvegarde (ou après réinitialisation), suit celle du fichier de configuration.
 * Si la personnalisation est désactivée, une ancienne sauvegarde est ignorée.
 */
export function useDashboardLayout({ layout: configured, customization }: AppConfig) {
  const initial = useMemo(() => (configured && parseLayout(configured)) ?? defaultLayout, [configured]);
  const [layout, setState] = useState<DashboardLayout>(() => {
    if (!customization) return initial;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) return parseLayout(JSON.parse(saved)) ?? initial;
    } catch { /* stockage indisponible ou contenu invalide */ }
    return initial;
  });

  const setLayout = useCallback((next: DashboardLayout) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignoré */ }
  }, []);

  const reset = useCallback(() => {
    setState(initial);
    try { localStorage.removeItem(KEY); } catch { /* ignoré */ }
  }, [initial]);

  return { layout, setLayout, reset };
}
