/**
 * Formats (colonnes:lignes) que chaque bloc du tableau de bord sait afficher ; le premier est celui par défaut.
 * Séparé de leur rendu (features/dashboard/blocks.tsx) pour que le fichier de configuration puisse être
 * vérifié hors du navigateur, au build et au démarrage de l'image Docker.
 */
export const BLOCK_SIZES = {
  distance: ['1:1', '2:1', '2:2'],
  'kpi-runs': ['1:1'],
  'kpi-time': ['1:1'],
  pace: ['1:1', '2:1', '2:2'],
  'kpi-elevation': ['1:1'],
  records: ['1:2'],
  streak: ['1:1', '2:1', '2:2', '4:1'],
  'heart-rate': ['1:1', '2:1'],
  weekday: ['1:1'],
  'distance-buckets': ['1:1'],
  'recent-runs': ['2:2'],
  map: ['2:2', '1:1', '4:2'],
  totals: ['2:1'],
} as const;
