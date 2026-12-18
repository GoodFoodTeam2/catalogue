# GoodFood — Microservice Catalogue

Microservice **Catalogue / Produit** du projet de refonte e-commerce **GoodFood**.
Il gère les produits et la carte (menus) proposés par les restaurants du réseau, ainsi que
leurs fournisseurs, et les expose aux autres briques du SI via l'API Gateway (Kong).

> Contexte, périmètre fonctionnel et choix d'architecture : voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
> Conventions de branches, commits et PR : voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Stack

| Élément          | Choix                                  |
| ---------------- | -------------------------------------- |
| Runtime          | Node.js 22                             |
| Framework        | NestJS 11 (TypeScript)                 |
| Base de données  | PostgreSQL 17 (base dédiée au service) |
| Conteneurisation | Docker / Docker Compose                |
| Tests            | Jest (unitaires) + Supertest (e2e)     |
| Qualité          | ESLint + Prettier                      |
| CI               | GitHub Actions                         |

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) avec Docker Compose **≥ 2.22** (nécessaire pour `docker compose watch`)
- Node.js 22 et npm (seulement pour lancer les commandes en dehors de Docker : lint, tests, IDE)

## Démarrage rapide (Docker)

```bash
# 1. Copier la configuration locale (à faire une seule fois)
cp .env.example .env

# 2. Lancer l'API et la base en mode développement, avec rechargement automatique
docker compose watch
```

L'API répond sur <http://localhost:3000> et PostgreSQL sur `localhost:5433`.
Les migrations sont appliquées automatiquement au démarrage de l'API.

```bash
# 3. Remplir la base avec les données de développement (10 restaurants)
docker compose exec api npm run seed
```

> Le port **5433** évite le conflit avec un PostgreSQL installé directement sur la machine
> (qui occupe souvent 5432). Il se change avec `DB_EXPOSED_PORT`.

### Consulter la base avec Adminer

Adminer (interface web) démarre avec les autres services sur <http://localhost:8081>.
Se connecter avec :

| Champ        | Valeur                          |
| ------------ | ------------------------------- |
| Système      | PostgreSQL                      |
| Serveur      | `db`                            |
| Utilisateur  | valeur de `DB_USER` (`.env`)    |
| Mot de passe | valeur de `DB_PASSWORD` (`.env`) |
| Base         | valeur de `DB_NAME` (`.env`)    |

Le port se change avec `ADMINER_EXPOSED_PORT`.

### Comment fonctionne le rechargement

`docker compose watch` surveille les fichiers du projet :

| Fichier modifié                                        | Action                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| `src/**`, `test/**`                                    | copié dans le conteneur, NestJS recompile et redémarre (≈ 1 s) |
| `tsconfig*.json`, `nest-cli.json`                      | copié puis conteneur redémarré                                |
| `package.json`, `package-lock.json`                    | image reconstruite (nouvelles dépendances installées)         |

Après un `npm install <paquet>` en local, le conteneur est donc reconstruit automatiquement.

### Commandes utiles

```bash
docker compose up -d db            # lancer uniquement la base (si l'API tourne en local)
docker compose logs -f api         # suivre les logs de l'API
docker compose exec db psql -U catalogue -d catalogue   # console SQL
docker compose exec api npm run seed                    # (re)remplir la base
docker compose down                # arrêter (les données sont conservées)
docker compose down -v             # arrêter ET supprimer les données de la base
```

Les données PostgreSQL sont stockées dans le volume Docker `goodfood-catalogue_db-data` :
elles survivent aux redémarrages et aux `docker compose down`.

## API

Documentation interactive (Swagger) : <http://localhost:3000/docs>
(spécification OpenAPI brute : <http://localhost:3000/docs-json>).

Toutes les routes sont versionnées (`/v1`) et en lecture seule. `:idOrSlug` accepte
l'identifiant (UUID) ou le slug du restaurant, par exemple `smash-capitole`.

| Route | Rôle |
| ----- | ---- |
| `GET /v1/health` | Santé, sans authentification : `200` `{"status":"up","database":"up"}`, `503` si PostgreSQL ne répond pas en 2 s |
| `GET /v1/restaurants` | Restaurants actifs, paginés (`items`, `total`, `page`, `limit`) : adresse avec coordonnées GPS, types de cuisine, conditions de livraison. Triés par nom, ou par distance avec `?latitude=&longitude=` ; `?search=` filtre sur le nom du restaurant ou celui de ses plats |
| `GET /v1/cities` | Villes avec leur pays et leur fuseau horaire (formulaire du back-office) |
| `GET /v1/cuisine-types` | Types de cuisine avec leur identifiant (formulaire du back-office) |
| `GET /v1/restaurants/:idOrSlug` | Fiche du restaurant : adresse, fuseau horaire, conditions de livraison, types de cuisine, horaires |
| `GET /v1/restaurants/:idOrSlug/products` | Produits du restaurant, non triés, chacun avec sa catégorie et ses allergènes |
| `GET /v1/restaurants/:idOrSlug/products/:productId` | Fiche détaillée d'un produit, avec ses options et leurs choix |

### Liste et recherche de restaurants

`GET /v1/restaurants?search=spaghetti&latitude=43.6045&longitude=1.4442&page=1&limit=20`

Réponse : `{ "items": [...], "total": 150, "page": 1, "limit": 20 }`. `total` compte tous les
restaurants qui correspondent, pas seulement ceux de la page.

- **Pagination** : `page` (à partir de 1, défaut 1) et `limit` (1 à 100, défaut 20). Une page
  au-delà de la dernière renvoie `items: []`.
- **Tri** : par nom sans position. Avec `latitude` et `longitude` (à fournir ensemble, en degrés
  décimaux), par distance croissante à vol d'oiseau (formule de haversine, calculée par
  PostgreSQL), et chaque restaurant porte `distanceKm` (arrondi au centième ; `null` sans
  position). Le tri précède la pagination : la page 2 suit la page 1.
- **Recherche** : avec `search` (2 à 100 caractères), un restaurant est renvoyé si son **nom** ou le nom d'un de
ses **produits** (catégories actives, produits en rupture compris) correspond : texte contenu
dans le nom, sans tenir compte des accents ni de la casse ; à partir de 4 caractères, la
recherche tolère les fautes de frappe. Chaque restaurant n'apparaît qu'une fois. La réponse
ne dit pas quel plat correspond.

### Recherche de produits

`GET /v1/restaurants/smash-capitole/products?search=burger`

Seul paramètre accepté : `search` (2 à 100 caractères), cherché dans le **nom** du produit,
sans tenir compte des accents ni de la casse. À partir de 4 caractères, la recherche tolère
les fautes de frappe (`tiramissu` trouve « Tiramisu »).

### Exemple : fiche détaillée d'un produit

```json
{
  "id": "01a181f2-…",
  "name": "Le Classic Smash",
  "description": "Double steak, cheddar, oignons, pickles, sauce smash",
  "priceCents": 1190,
  "imageUrl": null,
  "isVegetarian": false,
  "isAvailable": true,
  "category": { "id": "01a181f2-…", "name": "Smash burgers" },
  "allergens": [{ "code": "gluten", "name": "Gluten" }],
  "hasOptions": true,
  "options": [
    {
      "id": "01a181f2-…",
      "label": "Suppléments",
      "description": "Jusqu’à 3 suppléments",
      "minSelections": 0,
      "maxSelections": 3,
      "choices": [
        { "id": "01a181f2-…", "label": "Bacon", "priceDeltaCents": 150, "isAvailable": true }
      ]
    }
  ]
}
```

- Prix et suppléments en **centimes**.
- `isAvailable: false` : produit ou choix en rupture, affiché mais non sélectionnable.
- `minSelections` ≥ 1 : option obligatoire ; le client coche entre `minSelections` et `maxSelections` choix.

### Back-office (franchisés et administrateurs)

Jetons du microservice Auth (dépôt `auth`, `TokenService`), comme la Commande, la Livraison,
le Reporting et Kong : JWT signé en **HS256** avec la clé partagée `JWT_SIGNING_KEY` (même
valeur que dans l'Auth et Kong). Vérifiés : signature (tout autre algorithme est refusé),
`exp` et `nbf` (60 s de tolérance), `iss` (`GoodFood.Auth`) et `aud` (`GoodFood.Services`).
Rôles de l'Auth : `Admin` → `admin`, `Franchise` → `franchisee`, `Client` → `client` ;
`Courier` et `InternalService` n'ont aucune route ici (jeton refusé, `401`).

Les routes `/v1/back-office/...` exigent l'en-tête `Authorization: Bearer <jeton>` :

| Rôle | Accès |
| ---- | ----- |
| `admin` | tous les restaurants |
| `franchisee` | uniquement le restaurant dont il est propriétaire (`owner_user_id`) |
| `client` ou autre | refusé (403) |

Dans Swagger (`/docs`), le bouton **Authorize** permet de coller un jeton et de tester ces routes.

Gestion des restaurants : un administrateur crée (`POST`) et supprime (`DELETE`) ; un administrateur
ou le franchisé propriétaire modifie (`PATCH`). Un franchisé ne peut pas changer `slug`,
`ownerUserId` ni `isActive` (403). Sans `slug`, il est déduit du nom (`Sakura Liège` →
`sakura-liege`) ; un slug déjà pris renvoie 409. `cityId` et `cuisineTypeIds` viennent de
`GET /v1/cities` et `GET /v1/cuisine-types`. `openingHours` (créneaux `HH:MM`, jours 1 à 7,
sans chevauchement) et `cuisineTypeIds` remplacent la liste existante quand ils sont envoyés ;
`null` efface un champ facultatif. `DELETE` supprime aussi horaires, carte, fournisseurs et
ingrédients, sans retour possible : `isActive: false` retire le restaurant de l'application
sans rien perdre.

Préfixe des routes ci-dessous : `/v1/back-office/restaurants/:restaurantId`.

| Route | Rôle |
| ----- | ---- |
| `GET /v1/back-office/restaurants` | Restaurants que l'utilisateur peut gérer (sans préfixe), triés par nom et paginés comme la liste publique (`items`, `total`, `page`, `limit` ; `?page=&limit=`) : tout le réseau pour un admin, le sien pour un franchisé |
| `POST /v1/back-office/restaurants` | Créer un restaurant (**admin** seulement) |
| `GET /v1/back-office/restaurants/:restaurantId` | Fiche de gestion : fiche publique, propriétaire, statut, `cityId`, `cuisineTypeIds` (restaurant inactif compris) |
| `PATCH /v1/back-office/restaurants/:restaurantId` | Modifier un restaurant (admin, ou franchisé propriétaire) |
| `DELETE /v1/back-office/restaurants/:restaurantId` | Supprimer définitivement un restaurant et tout ce qui lui appartient (**admin** seulement) |
| **Catégories** | |
| `GET …/categories` | Toutes les catégories, actives ou non |
| `POST …/categories` | Créer une catégorie (`name`, `description`, `isActive`) |
| `PATCH …/categories/:categoryId` | Modifier, activer ou désactiver une catégorie |
| `DELETE …/categories/:categoryId` | Supprimer une catégorie vide (409 si elle contient des produits) |
| **Produits** | |
| `GET …/products` | Tous les produits, y compris ceux des catégories désactivées |
| `GET …/products/:productId` | Fiche détaillée avec les options |
| `POST …/products` | Créer un produit (`categoryId`, `name`, `priceCents`, `description`, `imageUrl`, `isVegetarian`, `isAvailable`, `allergens`) |
| `PATCH …/products/:productId` | Modifier un produit ; `categoryId` le déplace, `isAvailable: false` le **désactive** (visible, en rupture), `allergens` remplace la liste |
| `DELETE …/products/:productId` | Supprimer définitivement un produit et ses options |
| **Options** | |
| `POST …/products/:productId/options` | Créer une option avec ses choix |
| `PUT …/products/:productId/options/:optionId` | Remplacer une option et ses choix en un seul appel |
| `DELETE …/products/:productId/options/:optionId` | Supprimer une option et tous ses choix |
| **Fournisseurs** | |
| `GET …/suppliers` | Fournisseurs du restaurant, triés par nom |
| `POST …/suppliers` | Créer un fournisseur (`name`, `contactName`, `email`, `phone`, `notes`) |
| `POST …/suppliers/import` | Importer des fournisseurs depuis un fichier CSV (création uniquement, voir ci-dessous) |
| `PATCH …/suppliers/:supplierId` | Modifier un fournisseur |
| `DELETE …/suppliers/:supplierId` | Supprimer un fournisseur (409 s'il a encore des ingrédients) |
| `GET …/suppliers/:supplierId/products` | Plats qui utilisent un ingrédient du fournisseur |
| `GET …/products/:productId/suppliers` | Fournisseurs d'un plat, déduits de ses ingrédients |
| **Ingrédients et stocks** | |
| `GET …/suppliers/:supplierId/ingredients` | Ingrédients d'un fournisseur avec leur stock, triés par nom |
| `POST …/suppliers/:supplierId/ingredients` | Créer un ingrédient (`name`, `stockQuantity`) |
| `PATCH …/suppliers/:supplierId/ingredients/:ingredientId` | Modifier un ingrédient ou son stock |
| `DELETE …/suppliers/:supplierId/ingredients/:ingredientId` | Supprimer un ingrédient (409 s'il est encore utilisé par des plats) |
| `GET …/ingredients` | Ingrédients du restaurant avec leur fournisseur ; `?lowStock=true` pour les alertes de stock bas |
| `GET …/products/:productId/ingredients` | Ingrédients d'un plat avec leur stock (lecture seule) |
| `PUT …/products/:productId/ingredients` | Remplacer les ingrédients d'un plat (`ingredientIds`, liste vide pour tout retirer) |

#### Options et choix

Le même corps sert à la création (`POST`) et au remplacement (`PUT`) :

```json
{
  "label": "Suppléments",
  "description": "Jusqu’à 3 suppléments",
  "minSelections": 0,
  "maxSelections": 3,
  "choices": [
    { "id": "01a181f2-…", "label": "Bacon", "priceDeltaCents": 150, "isAvailable": true },
    { "label": "Oignons frits", "priceDeltaCents": 80 }
  ]
}
```

- Au moins **un choix** ; `minSelections` ≤ `maxSelections` et ≤ nombre de choix.
- En `PUT` : un choix **avec `id`** est mis à jour (son identifiant est conservé), un choix
  **sans `id`** est créé, un choix existant **absent** de la liste est supprimé. Le tout en une
  transaction : en cas d'erreur, rien n'est modifié.
- L'ordre des choix renvoyés n'est pas garanti.

#### Fournisseurs

Chaque restaurant gère ses propres fournisseurs : il n'existe pas de fournisseur commun
au réseau, et un même nom peut exister dans deux restaurants. Un fournisseur fournit des
**ingrédients** (voir ci-dessous) : les fournisseurs d'un plat et les plats d'un fournisseur
se déduisent des ingrédients du plat, il n'y a pas de lien direct à saisir.

- `name` est obligatoire et unique dans le restaurant (150 caractères maximum).
- `phone` au format E.164 (`+33561000001`), `email` valide ; `contactName`, `email`,
  `phone` et `notes` sont facultatifs.

#### Ingrédients et stocks

Un ingrédient appartient à un fournisseur : le front back-office le crée et met à jour son
stock depuis la fiche du fournisseur. Un plat utilise des ingrédients de son restaurant,
mais ne peut pas les modifier : il ne fait qu'en lire le stock.

- `name` est obligatoire, unique chez le fournisseur (150 caractères maximum).
- `stockQuantity` est un entier en **pièces**, de 0 à 1 000 000 : une pièce permet de faire
  un plat. Le stock n'est pas décompté par les commandes, le franchisé le met à jour.
- Chaque ingrédient renvoyé indique `stockStatus` : `ok` (5 pièces ou plus), `low`
  (moins de 5) ou `out_of_stock` (0).
- `GET …/ingredients?lowStock=true` ne garde que les stocks bas et les ruptures, du stock
  le plus faible au plus élevé : c'est la liste des ingrédients à recommander.
- `PUT …/products/:productId/ingredients` n'accepte que des ingrédients des fournisseurs du
  même restaurant (400 sinon, avec la liste des identifiants refusés).

```json
{
  "id": "019a…",
  "name": "Tomates San Marzano",
  "stockQuantity": 4,
  "stockStatus": "low",
  "supplier": { "id": "019a…", "name": "Épicerie Italienne Graslin" }
}
```

#### Import CSV des fournisseurs

`POST …/suppliers/import`, en `multipart/form-data`, fichier dans le champ `file`.
Exemple prêt à l'emploi : [docs/examples/suppliers.csv](docs/examples/suppliers.csv).

```csv
name;contactName;email;phone;notes
Boulangerie Martin;Jeanne Martin;contact@boulangerie-martin.fr;+33561000001;Livraison avant 9 h
Primeur des Halles;;primeur.halles@example.fr;;
```

- Fichier `.csv` encodé en UTF-8 (BOM accepté), séparateur `;`, 1 Mo maximum (413 au-delà).
- En-tête obligatoire ; seule la colonne `name` est requise, les autres colonnes sont
  `contactName`, `email`, `phone` et `notes`. Une cellule vide équivaut à une valeur absente.
- **Création uniquement** : l'import ne modifie ni ne supprime aucun fournisseur existant.
  Un nom déjà présent dans le restaurant, ou en double dans le fichier, est une erreur.
- **Tout ou rien** : à la moindre erreur, aucun fournisseur n'est créé et la réponse 400
  liste les erreurs par numéro de ligne du fichier (l'en-tête est la ligne 1).

Succès : `201 { "created": 2 }`. Refus :

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Import refusé : aucun fournisseur n'a été créé",
  "errors": [
    { "line": 3, "errors": ["name « Primeur des Halles » existe déjà dans ce restaurant"] }
  ]
}
```

#### Obtenir un jeton en développement

```bash
# JWT_SIGNING_KEY dans .env : même valeur que dans le .env du dépôt auth
npm run auth:dev-token -- --restaurant smash-capitole   # jeton du franchisé de Smash Capitole
npm run auth:dev-token -- --role admin                  # jeton administrateur
```

### Erreurs

| Code | Cas |
| ---- | --- |
| 400 | Paramètre invalide ou inconnu, identifiant de produit qui n'est pas un UUID ; back-office : corps invalide, ingrédient d'un autre restaurant, fichier d'import absent ou invalide |
| 401 | Back-office : jeton absent, invalide ou expiré |
| 403 | Back-office : rôle non autorisé ou restaurant d'un autre franchisé |
| 404 | Restaurant inconnu ou inactif ; produit inexistant, d'un autre restaurant ou dans une catégorie désactivée |
| 409 | Back-office : nom déjà utilisé (catégorie ou fournisseur dans le restaurant, produit dans la catégorie, ingrédient chez le fournisseur), catégorie qui contient encore des produits, fournisseur qui a encore des ingrédients, ingrédient encore utilisé par des plats |
| 413 | Back-office : fichier d'import CSV de plus de 1 Mo |

### Journaux

Une ligne par requête terminée (`[HTTP] GET /v1/restaurants/smash-capitole 200 12.3ms request_id=…`) :
méthode, chemin sans chaîne de requête, statut, durée et identifiant `X-Kong-Request-Id` posé
par Kong (`-` hors de Kong). La Livraison transmet le même en-tête quand elle lit un
restaurant : une requête se suit de Kong au Catalogue. Aucun en-tête (jeton, cookie) n'est
journalisé.

### Résilience (SCRUM-126)

- Kong interroge `GET /v1/health` toutes les 5 s : après 3 échecs, il répond `503` à la place
  du Catalogue jusqu'à 2 succès. La route doit rester rapide et ne vérifier que la base.
- Connexion à PostgreSQL abandonnée après 5 s (`connectTimeoutMS`), avant le délai de Kong (10 s).
- Arrêt propre sur `SIGTERM` (`enableShutdownHooks`) : connexions fermées avant de quitter.
- Aucun état en mémoire entre deux requêtes : plusieurs instances peuvent tourner derrière Kong.

## Base de données

Schéma géré par **TypeORM** avec des migrations versionnées dans `src/database/migrations/`
(`synchronize` est désactivé). Le modèle est décrit dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#modèle-de-données).

### Données de développement

`npm run seed` crée **10 restaurants** dans 10 villes (France, Belgique, Luxembourg),
chacun avec son nom, son adresse, ses horaires, ses types de cuisine et sa carte :
environ 100 produits au total, avec allergènes, options (cuisson, suppléments, sauces,
tailles) et quelques ruptures. Chaque restaurant a aussi 3 fournisseurs. Quatre
restaurants (Le Comptoir d'Oberkampf, Trattoria Graslin, Smash Capitole, Brasserie Flagey)
ont des ingrédients liés à leurs plats, dont certains en stock bas ou en rupture pour
tester les alertes.

- Les identifiants des restaurants et de leurs franchisés (`owner_user_id`) sont fixes :
  voir [src/database/seeds/data/restaurants.ts](src/database/seeds/data/restaurants.ts)
  pour les partager avec les autres services (Auth, Commande, Livraison).
- Le seed est rejouable : il **vide** les tables de la carte avant de les remplir
  (les allergènes, remplis par migration, sont conservés).
- Il refuse de tourner si `NODE_ENV=production`.

### Migrations

Après avoir modifié une entité, générer la migration correspondante :

```bash
# depuis le conteneur
docker compose exec api npm run migration:generate -- src/database/migrations/NomDeLaMigration
docker compose exec api npm run migration:run
docker compose exec api npm run migration:revert   # annuler la dernière
```

Depuis la machine hôte, préfixer par `DB_HOST=localhost DB_PORT=5433`.

## Développement sans Docker pour l'API

```bash
npm install
docker compose up -d db   # la base reste dans Docker
# dans .env, mettre DB_HOST=localhost et DB_PORT=5433
npm run start:dev
```

## Variables d'environnement

Définies dans `.env` (copie de [.env.example](.env.example), jamais commité).

| Variable           | Défaut      | Rôle                                                  |
| ------------------ | ----------- | ----------------------------------------------------- |
| `NODE_ENV`         | development | Environnement d'exécution                             |
| `PORT`             | 3000        | Port d'écoute de l'API dans le conteneur              |
| `APP_EXPOSED_PORT` | 3000        | Port de l'API exposé sur la machine hôte              |
| `DB_HOST`          | db          | Hôte PostgreSQL (`db` dans Docker, `localhost` sinon) |
| `DB_PORT`          | 5432        | Port PostgreSQL vu par l'API                          |
| `DB_EXPOSED_PORT`  | 5433        | Port PostgreSQL exposé sur la machine hôte            |
| `DB_USER`          | catalogue   | Utilisateur PostgreSQL                                |
| `DB_PASSWORD`      | catalogue   | Mot de passe PostgreSQL (valeur de dev uniquement)    |
| `DB_NAME`          | catalogue   | Nom de la base                                        |
| `DB_RUN_MIGRATIONS`| true        | Appliquer les migrations au démarrage de l'API        |
| `ADMINER_EXPOSED_PORT` | 8081    | Port d'Adminer sur la machine hôte                    |
| `JWT_SIGNING_KEY` | (vide) | Clé partagée des jetons de l'Auth (HS256), même valeur que `JWT_SIGNING_KEY` du dépôt auth et de Kong ; vide = back-office refusé (401) |
| `JWT_ISSUER` | GoodFood.Auth | Émetteur attendu (`iss`) |
| `JWT_AUDIENCE` | GoodFood.Services | Audience attendue (`aud`) |

## Scripts npm

| Commande               | Rôle                                     |
| ---------------------- | ---------------------------------------- |
| `npm run start:dev`    | Lancer l'API en mode watch               |
| `npm run build`        | Compiler dans `dist/`                    |
| `npm run start:prod`   | Lancer la version compilée               |
| `npm run lint`         | ESLint (avec correction automatique)     |
| `npm run typecheck`    | Vérifier les types TypeScript de tout le projet |
| `npm run format`       | Formater le code avec Prettier           |
| `npm run test`         | Tests unitaires                          |
| `npm run test:e2e`     | Tests end-to-end (base Docker lancée et remplie par le seed ; depuis l'hôte : `DB_HOST=localhost DB_PORT=5433`) |
| `npm run test:cov`     | Couverture de tests                      |
| `npm run test:integration` | Tests d'intégration avec couverture et seuils (comme la CI ; même prérequis que `test:e2e`) |
| `npm run seed`         | Remplir la base (données de dev)         |
| `npm run auth:dev-token -- <options>` | Générer un jeton de dev au format de l'Auth (`--restaurant <slug>`, `--role admin`) |
| `npm run migration:generate -- <chemin>` | Générer une migration  |
| `npm run migration:run`    | Appliquer les migrations             |
| `npm run migration:revert` | Annuler la dernière migration        |

## Image de production

Le `Dockerfile` contient une cible `production` (image légère, dépendances de prod
uniquement, utilisateur non root) :

```bash
docker build --target production -t goodfood/catalogue .
```

## Organisation du dépôt

```
src/            code source NestJS
test/           tests end-to-end
docs/           documentation projet (architecture, décisions)
.github/        pipeline CI
Dockerfile      images development / production
docker-compose.yml  environnement de dev (API + PostgreSQL)
```
