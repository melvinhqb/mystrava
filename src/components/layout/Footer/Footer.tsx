const REPO_URL = 'https://github.com/melvinhqb/mystrava';

export interface FooterProps {
  info?: string;
  /** Données fictives : elles ne viennent pas de Strava. */
  demo?: boolean;
}

export function Footer({ info, demo = false }: FooterProps) {
  return (
    <footer className="footer">
      <span>
        {demo ? 'Mode démo : données fictives' : 'Données fournies par Strava'} ·{' '}
        <a className="small-link" href={REPO_URL} target="_blank" rel="noopener">Code source sur GitHub ↗</a>
      </span>
      {info && <span>{info}</span>}
    </footer>
  );
}
