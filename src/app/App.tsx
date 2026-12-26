import { useEffect, useState } from 'react';
import type { AppConfig } from '@/config';
import { Footer, Topbar, WelcomeScreen } from '@/components/layout';
import {
  Dashboard,
  isPeriod,
  LayoutControls,
  PeriodSelector,
  useDashboardLayout,
} from '@/features/dashboard';
import { usePersistentState } from '@/hooks/usePersistentState';
import { useStravaData } from '@/hooks/useStravaData';
import { athleteName } from '@/lib/athlete';

export function App({ config }: { config: AppConfig }) {
  const state = useStravaData();
  const [period, setPeriod] = usePersistentState('running.period', config.period, isPeriod);
  const { layout, setLayout, reset } = useDashboardLayout(config);
  const [editing, setEditing] = useState(false);
  const data = state.status === 'ready' ? state.data : null;

  useEffect(() => {
    const name = athleteName(data?.athlete);
    if (name) document.title = `${name} · Course à pied`;
  }, [data]);

  const footerInfo = !data || data.demo
    ? undefined
    : `${data.runs.length} sorties · mis à jour le ${new Date(data.fetchedAt).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}`;

  return (
    <>
      <Topbar
        athlete={data?.athlete}
        demo={data?.demo}
        actions={data && (
          <>
            <PeriodSelector value={period} onChange={setPeriod} />
            {config.customization && <LayoutControls editing={editing} onEditingChange={setEditing} onReset={reset} />}
          </>
        )}
      />
      <main>
        {state.status === 'loading' && <p className="status" role="status">Chargement…</p>}
        {state.status === 'error' && <p className="status" role="status">{state.message}</p>}
        {state.status === 'empty' && <WelcomeScreen />}
        {data && <Dashboard data={data} period={period} layout={layout} editing={editing} onLayoutChange={setLayout} />}
      </main>
      <Footer info={footerInfo} demo={data?.demo} />
    </>
  );
}
