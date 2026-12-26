# Configuration

`mystrava.config.yml`, à la racine du dépôt, définit ce que voit un visiteur à sa première visite. Toutes les options
sont facultatives, et les commentaires du fichier rappellent les valeurs possibles.

| Option | Défaut | Rôle |
| --- | --- | --- |
| `customization` | `true` | Affiche le bouton **Personnaliser**. `false` impose la même disposition à tout le monde |
| `period` | `365` | Période affichée au départ : `30`, `90`, `365` ou `all` |
| `theme.accent` | `"#FC4C02"` | Couleur principale, **entre guillemets** (sinon YAML y voit un commentaire) |
| `layout` | disposition d'origine | Blocs affichés, dans l'ordre, avec leur format et leurs réglages |

```yaml
customization: false
period: 90
theme:
  accent: "#0066CC"
layout:
  - { block: distance, size: "2:2" }
  - { block: pace, size: "2:1" }
  - block: map
    size: "4:2"
    options: { center: [48.8566, 2.3522], zoom: 12 }
```

Les blocs et leurs formats sont listés dans [development.md](development.md#personnaliser-la-disposition).

## Quand la configuration s'applique

- **`npm run dev`** : la page se recharge à chaque modification du fichier.
- **Build** : la configuration est inscrite dans `index.html`. Il faut reconstruire le site pour en changer.
- **Docker** : l'image contient la configuration du dépôt. Pour utiliser la vôtre, montez-la sur
  `/app/mystrava.config.yml` ; elle est lue au démarrage du conteneur (voir [docker.md](docker.md)).

La variable `MYSTRAVA_CONFIG` désigne un autre fichier, par exemple hors du dépôt :
`MYSTRAVA_CONFIG=../ma-config.yml npm run build`.

Une option inconnue ou une valeur invalide **arrête** le build (ou le conteneur), avec la liste des erreurs.

## Personnalisation des visiteurs

Le fichier définit la configuration **par défaut**. Un visiteur qui a déjà réorganisé son tableau de bord ou choisi une
période garde ses choix, enregistrés dans son navigateur ; **Personnaliser → Réinitialiser** lui rend la disposition du
fichier. Avec `customization: false`, les dispositions enregistrées sont ignorées ; le choix de la période reste possible.

La configuration est publique : elle est lisible dans le code source de la page. Évitez d'y centrer la carte sur votre
domicile.

## Couleurs

Les autres nuances (fonds, dégradé, graphiques, calendrier, favicon) sont déduites de `theme.accent` par
`src/config/theme.ts`, en thème clair et sombre. La lisibilité est préservée : texte foncé sur une couleur claire,
couleur éclaircie en thème sombre si elle est trop foncée. La palette de la carte de chaleur ne change pas.
