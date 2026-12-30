<div align="center">

<img src="public/favicon.svg" width="64" height="64" alt="">

# MyStrava

**Tableau de bord de course à pied, alimenté par l'API Strava.**

**[Voir la démo →](https://mystrava.demo.melvinhqb.com)** (données fictives, John Doe)

[![Démo](https://github.com/melvinhqb/mystrava/actions/workflows/deploy-demo.yml/badge.svg)](https://github.com/melvinhqb/mystrava/actions/workflows/deploy-demo.yml)
[![Release](https://img.shields.io/github/v/release/melvinhqb/mystrava)](https://github.com/melvinhqb/mystrava/releases)

</div>

---

Une page statique en style **bento**, responsive, claire ou sombre selon le système, aux couleurs de Strava (`#FC4C02`).
Les données sont récupérées par un script (`npm run sync`) ou par l'image Docker : elles ne sont jamais commitées
dans le dépôt, et aucun secret ni connexion n'est nécessaire côté visiteur.

## Prérequis

> [!IMPORTANT]
> **Un abonnement Strava payant est nécessaire** pour utiliser ce projet avec ses propres données.

- un compte **Strava avec abonnement payant** ;
- **Node.js ≥ 20.19** (22 recommandé, voir `.nvmrc`) pour le développement, ou Docker ;
- pour l'héberger : Docker, ou n'importe quel hébergeur de fichiers statiques.

## Fonctionnalités

- **Indicateurs de la période** (30 j, 90 j, 1 an ou tout) : distance, sorties, temps, allure, dénivelé, comparés à la période précédente
- **Tendances** : volume hebdomadaire sur 12 semaines, tendance sur 26 semaines, allure moyenne mois par mois
- **Records** : plus longue sortie, allure la plus rapide (≥ 5 km), plus gros dénivelé, meilleure semaine
- **Régularité** : semaines consécutives avec au moins une sortie
- **Calendrier** des sorties sur un an, jours de sortie préférés, répartition des distances
- **Dernières sorties** (liens vers Strava) et totaux de l'athlète
- **Carte des sorties** : heatmap des tracés de la période (nombre de passages) sur un fond OpenStreetMap, centrés sur la zone la plus parcourue
- **Configuration** dans un fichier YAML : disposition, couleur, période, personnalisation par les visiteurs
- **Données de démo** en ligne et en dev : sans `data.json` local, l'app affiche des données fictives

Seules les activités `Run`, `TrailRun` et `VirtualRun` visibles par tous sont prises en compte (ni « Abonnés », ni « Moi uniquement »).
Le site demande aux moteurs de recherche de ne pas le référencer (`noindex`). Les tracés GPS publiés sont
simplifiés et privés de leurs 300 premiers et derniers mètres, pour ne pas révéler les lieux de départ et d'arrivée.

## Stack

| | |
| --- | --- |
| Interface | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| Build | [Vite](https://vite.dev) |
| Composants | [Storybook](https://storybook.js.org) (+ addon accessibilité) |
| Qualité | ESLint, `tsc` en mode strict |
| Données | API Strava → `data.json` généré par `npm run sync` (jamais commité) |
| Hébergement | Image Docker publiée sur GHCR, ou fichiers statiques |

## Démarrage rapide

```sh
npm install
npm run dev          # http://localhost:5173 — données de démo
npm run sync         # optionnel : tes vraies données Strava (secrets dans .env)
npm run storybook    # http://localhost:6006
```

| Script | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types + build de production dans `dist/` |
| `npm run build:demo` | Build de la démo en ligne (données fictives) dans `dist-demo/` |
| `npm run preview` | Sert le build de production |
| `npm run lint` | ESLint |
| `npm test` | Tests de la configuration |
| `npm run typecheck` | Vérification des types seule |
| `npm run storybook` | Storybook en développement |
| `npm run build-storybook` | Build statique de Storybook dans `dist/storybook/` |
| `npm run sync` | Récupère les données Strava dans `public/data.json` (secrets dans `.env`, voir `.env.example`) |

## Docker

Chaque release publie une image sur GitHub Container Registry. Elle ne contient ni données ni secrets :
elle récupère les données Strava au démarrage, puis toutes les 12 h.

```sh
docker run -d -p 8080:8080 --env-file .env ghcr.io/melvinhqb/mystrava:latest
```

Pour publier une nouvelle version : `npm version minor && git push --follow-tags`.
Détails dans [docs/docker.md](docs/docker.md).

## Structure

```
src/
├── app/            # Composant racine
├── config/         # Format de mystrava.config.yml, couleurs du thème
├── api/            # Chargement de data.json et données de démo
├── components/
│   ├── ui/         # Briques génériques (Tile, StatTile, BarChart…)
│   └── layout/     # Topbar, Footer, WelcomeScreen
├── features/
│   └── dashboard/  # Tuiles du tableau de bord et calculs statistiques
├── hooks/          # Hooks React partagés
├── lib/            # Utilitaires purs (dates, formatage)
├── stories/        # Introduction, fixtures et décorateurs Storybook
├── styles/         # CSS global et variables de thème
└── types/          # Types du format data.json
scripts/
├── config.ts       # Lecture de mystrava.config.yml et ajout à index.html
├── fetch-strava.ts # Synchronisation avec l'API Strava
└── server.ts       # Serveur de l'image Docker
```

Détails dans [docs/architecture.md](docs/architecture.md).

## Documentation

- [Configuration](docs/configuration.md) — `mystrava.config.yml` : disposition, couleur, options
- [Architecture](docs/architecture.md) — organisation du code, flux de données, conventions
- [Développement et Storybook](docs/development.md) — travailler sur l'interface, écrire des stories
- [Configuration Strava](docs/strava-setup.md) — créer l'application Strava et les secrets du dépôt
- [Déploiement](docs/deployment.md) — démo en ligne et hébergement avec ses propres données
- [Docker](docs/docker.md) — image, release et hébergement autonome
