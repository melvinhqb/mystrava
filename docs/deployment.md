# Déploiement

Trois workflows GitHub Actions :

| Workflow | Déclencheur | Rôle |
| --- | --- | --- |
| `deploy-demo.yml` — Démo | push sur `main`, manuel | Build de la démo (données fictives) et publication sur Cloudflare |
| `ci.yml` — CI | pull request | Lint, builds de l'app, de la démo et de Storybook |
| `release.yml` — Release | tag `X.Y.Z` | Image Docker sur GHCR et release GitHub (voir [docker.md](docker.md)) |

Aucun n'utilise de vraies données ni de secret Strava.

## Démo en ligne

<https://mystrava.demo.melvinhqb.com> montre l'application avec des données fictives, sous l'identité de John Doe
(`src/api/demo.ts`) :

- `npm run build:demo` construit dans `dist-demo/` une version qui ne charge jamais `data.json` ; si le fichier existe
  en local, il est retiré du build ;
- `wrangler.jsonc` décrit le Worker Cloudflare `mystrava-demo` (fichiers statiques seuls) et son domaine. Cloudflare
  crée l'enregistrement DNS et le certificat au premier déploiement ;
- `deploy-demo.yml` a besoin de deux secrets de dépôt : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.

## Avec ses propres données

- **Docker** : l'image récupère les données au démarrage puis toutes les 12 h, voir [docker.md](docker.md).
- **Fichiers statiques** : avec les secrets Strava ([strava-setup.md](strava-setup.md)), lancez `npm run sync` puis
  `npm run build`, et publiez `dist/`. Relancez les deux commandes pour rafraîchir les données.

Vite est configuré avec `base: './'` : le site fonctionne quel que soit le sous-chemin.

## Aperçu des liens et écran d'accueil

`index.html` contient les métadonnées Open Graph, `public/manifest.webmanifest` celles de l'installation sur l'écran
d'accueil. Les messageries et réseaux sociaux exigent une adresse complète pour l'image d'aperçu (`public/og.jpg`) :
donnez celle du site au build, sinon l'aperçu s'affichera souvent sans image.

```sh
VITE_SITE_URL=https://mystrava.example.com npm run build
```

L'image Docker publiée ne connaît pas votre adresse : pour avoir l'image d'aperçu, construisez-la
avec `docker build --build-arg VITE_SITE_URL=https://mystrava.example.com .`

## Points d'attention

- **Données publiques** : `data.json` est accessible à quiconque peut ouvrir la page.
- **Référencement** : la page porte `<meta name="robots" content="noindex…">`. C'est une demande, respectée par les
  grands moteurs, pas une protection. Pour restreindre l'accès, placez une authentification devant le site.
