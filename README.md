# GoodFood — Microservice Catalogue

Microservice **Catalogue / Produit** du projet de refonte e-commerce **GoodFood**.
Il gère les produits et la carte (menus) proposés par les restaurants du réseau, et les
expose aux autres briques du SI via l'API Gateway (Kong).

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

L'API répond sur <http://localhost:3000> et PostgreSQL sur `localhost:5432`.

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
docker compose down                # arrêter (les données sont conservées)
docker compose down -v             # arrêter ET supprimer les données de la base
```

Les données PostgreSQL sont stockées dans le volume Docker `goodfood-catalogue_db-data` :
elles survivent aux redémarrages et aux `docker compose down`.

## Développement sans Docker pour l'API

```bash
npm install
docker compose up -d db   # la base reste dans Docker
# dans .env, mettre DB_HOST=localhost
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
| `DB_EXPOSED_PORT`  | 5432        | Port PostgreSQL exposé sur la machine hôte            |
| `DB_USER`          | catalogue   | Utilisateur PostgreSQL                                |
| `DB_PASSWORD`      | catalogue   | Mot de passe PostgreSQL (valeur de dev uniquement)    |
| `DB_NAME`          | catalogue   | Nom de la base                                        |

## Scripts npm

| Commande               | Rôle                                     |
| ---------------------- | ---------------------------------------- |
| `npm run start:dev`    | Lancer l'API en mode watch               |
| `npm run build`        | Compiler dans `dist/`                    |
| `npm run start:prod`   | Lancer la version compilée               |
| `npm run lint`         | ESLint (avec correction automatique)     |
| `npm run format`       | Formater le code avec Prettier           |
| `npm run test`         | Tests unitaires                          |
| `npm run test:e2e`     | Tests end-to-end                         |
| `npm run test:cov`     | Couverture de tests                      |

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
