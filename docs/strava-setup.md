# Configuration Strava

La synchronisation (`npm run sync` ou l'image Docker) a besoin de trois secrets pour interroger l'API.

> [!IMPORTANT]
> Ces étapes nécessitent un **abonnement Strava payant**.

## 1. Créer une application Strava

Sur <https://www.strava.com/settings/api>, créez une application avec `localhost` comme
*Authorization Callback Domain*. Notez le **Client ID** et le **Client Secret**.

## 2. Autoriser l'application

Ouvrez cette URL (remplacez `CLIENT_ID`) :

```
https://www.strava.com/oauth/authorize?client_id=CLIENT_ID&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=read,activity:read
```

Après validation, le navigateur part vers `http://localhost/?state=&code=XXXX&scope=…` (la page en erreur est normale).
Copiez la valeur de `code`.

> Le scope `activity:read` exclut les activités privées (« Moi uniquement ») : elles ne seront jamais publiées.

## 3. Obtenir le refresh token

Le code n'est valable qu'une fois et quelques minutes :

```sh
curl -X POST https://www.strava.com/oauth/token \
  -d client_id=CLIENT_ID -d client_secret=CLIENT_SECRET \
  -d code=XXXX -d grant_type=authorization_code
```

Copiez la valeur de `refresh_token` dans la réponse.

## 4. Fournir les secrets

Dans `.env` en local (voir `.env.example`), ou en variables d'environnement avec Docker ou une CI :

| Nom | Valeur |
| --- | --- |
| `STRAVA_CLIENT_ID` | Client ID |
| `STRAVA_CLIENT_SECRET` | Client Secret |
| `STRAVA_REFRESH_TOKEN` | refresh token de l'étape 3 |

## 5. Première synchronisation

`npm run sync` écrit `public/data.json`, ignoré par git. Avec Docker, elle a lieu au démarrage du conteneur.

## Dépannage

- **Échec de la synchronisation** : vérifiez les trois secrets ; le `data.json` précédent n'est pas modifié.
- **Avertissement « nouveau refresh token »** : Strava a renouvelé le jeton ; mettez à jour le secret
  `STRAVA_REFRESH_TOKEN` avec la nouvelle valeur.
