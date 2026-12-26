import { useEffect, useState } from 'react';
import { fetchStravaData, toDashboardData } from '@/api/strava';
import type { DashboardData, StravaData } from '@/types/strava';

export type DataState =
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: DashboardData };

// Build de la démo en ligne (`npm run build:demo`) : toujours les données fictives, jamais data.json.
const IS_DEMO = import.meta.env.MODE === 'demo';

// Hors démo, les conditions sont connues au build : Vite retire le générateur de données fictives du bundle.
async function loadData(): Promise<StravaData | null> {
  if (!IS_DEMO) {
    const data = await fetchStravaData();
    if (data || !import.meta.env.DEV) return data;
  }
  return (await import('@/api/demo')).makeDemoData();
}

/** Charge data.json ; données fictives dans le build de démo, ou en dev s'il n'existe pas. */
export function useStravaData(): DataState {
  const [state, setState] = useState<DataState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    loadData()
      .then((raw) => { if (!cancelled) setState(raw ? { status: 'ready', data: toDashboardData(raw) } : { status: 'empty' }); })
      .catch((e: Error) => { if (!cancelled) setState({ status: 'error', message: e.message }); });
    return () => { cancelled = true; };
  }, []);

  return state;
}
