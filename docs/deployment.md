# Déploiement

Quatre workflows GitHub Actions :

| Workflow | Déclencheur | Rôle |
| --- | --- | --- |
| `deploy.yml` — Déploiement GitHub Pages | 2×/jour (05:17 et 17:17 UTC), push sur `main`, manuel | Récupère les données Strava, build de l'app et de Storybook, publication sur Pages |
| `deploy-demo.yml` — Démo | push sur `main`, manuel | Build de la démo (données fictives) et publication sur Cloudflare |
| `ci.yml` — CI | pull request | Lint, build, build Storybook (sans données Strava) |
| `release.yml` — Release | tag `X.Y.Z` | Image Docker sur GHCR et release GitHub (voir [docker.md](docker.md)) |

## Démo en ligne

<https://mystrava.demo.melvinhqb.com> montre l'application avec des données fictives, sous l'identité de John Doe
(`src/api/demo.ts`). Elle est indépendante du déploiement GitHub Pages :

- `npm run build:demo` construit dans `dist-demo/` une version qui ne charge jamais `data.json` ; si le fichier existe
  en local, il est retiré du build ;
- `wrangler.jsonc` décrit le Worker Cloudflare `mystrava-demo` (fichiers statiques seuls) et son domaine. Cloudflare
  crée l'enregistrement DNS et le certificat au premier déploiement ;
- `deploy-demo.yml` a besoin de deux secrets de dépôt : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.

## Les données ne sont jamais commitées

`deploy.yml` exécute `npm run sync` juste avant le build : `public/data.json` est créé dans l'environnement
éphémère de l'Action, copié par Vite dans `dist/`, puis publié avec le site. Le fichier est listé dans
`.gitignore` et le workflow n'a que la permission `contents: read` : il ne peut pas écrire dans le dépôt.

Si la récupération échoue (jeton expiré, API indisponible…), le job s'arrête avant la publication et la
version précédente du site reste en ligne.

## Configuration de GitHub Pages

Dans *Settings → Pages*, choisissez **Source : GitHub Actions** (et non plus « Deploy from a branch »).

## Contenu publié

```
dist/
├── index.html, assets/   # application
├── data.json             # données Strava du jour (uniquement dans l'artefact publié)
└── storybook/            # Storybook statique (données de démo uniquement)
```

Vite est configuré avec `base: './'` : le site fonctionne quel que soit le sous-chemin
(`https://<utilisateur>.github.io/mystrava/`).

## Points d'attention

- **Désactivation des tâches planifiées** : GitHub suspend les déclencheurs `schedule` d'un dépôt public
  après 60 jours sans activité. Comme les données ne sont plus commitées, aucun commit automatique ne
  maintient le dépôt actif ; GitHub envoie un e-mail avant la suspension, et il suffit de réactiver le
  workflow dans l'onglet *Actions*.
- **Données publiques** : `data.json` reste accessible à quiconque connaît l'URL, comme la page elle-même.
- **Référencement** : la page et Storybook portent `<meta name="robots" content="noindex…">`. C'est une demande,
  respectée par les grands moteurs, pas une protection : GitHub Pages ne permet ni authentification ni en-tête
  `X-Robots-Tag` (l'image Docker l'envoie, elle). Ne mettez pas l'URL du site en page d'accueil du dépôt public.
