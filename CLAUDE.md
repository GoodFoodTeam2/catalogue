# CLAUDE.md

Contexte pour les assistants de code travaillant sur ce dépôt.

## Projet

Microservice **Catalogue / Produit** de GoodFood (NestJS 11, TypeScript, PostgreSQL).
Périmètre, place dans le SI et exigences : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
Lancement et variables d'environnement : [README.md](README.md).

## Règles de travail

- Gitflow strict (voir [CONTRIBUTING.md](CONTRIBUTING.md)) : partir de `develop`,
  créer `feature/<sujet>`, ouvrir une PR vers `develop`. Ne jamais commiter sur `main` ou `develop`.
- Commits au format Conventional Commits, en français.
- Documentation et messages en français ; code (identifiants) en anglais.
- Avant de proposer une PR : `npm run lint`, `npm run format:check`, `npm run test`, `npm run build`.

## Conventions de code

- Un module NestJS par domaine métier (`src/products/`, `src/categories/`...) :
  `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `entities/`.
- Valider les entrées via des DTO ; ne jamais faire confiance au client.
- Configuration uniquement par variables d'environnement (voir `.env.example`), aucun secret dans le code.
- Le service ne garde aucun état en mémoire (scalabilité horizontale).
- Tests unitaires à côté du fichier testé (`*.spec.ts`), tests e2e dans `test/`.

## Base de données

- TypeORM + PostgreSQL. Entités dans `src/<domaine>/entities/`, à déclarer dans
  `src/database/entities.ts`. Modèle complet : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#modèle-de-données).
- Toute entité hérite de `BaseEntity` (`src/common/entities/base.entity.ts`) : `id` UUID v7
  généré par l'application, `createdAt`, `updatedAt`.
- `synchronize` est désactivé : tout changement de schéma passe par une migration générée
  (`npm run migration:generate -- src/database/migrations/<Nom>`), relue puis commitée.
  Les données de référence nécessaires en production (allergènes) vont dans une migration, pas dans le seed.
- Colonnes en `snake_case` en base (`name: 'restaurant_id'`), propriétés en `camelCase`.
  Indexer explicitement les clés étrangères non couvertes par une contrainte unique.
- Multi-restaurant : catégories, horaires et options sont rattachés à un restaurant ;
  un produit l'est via sa catégorie. Toute requête de back-office filtre par restaurant.
- Le franchisé (`restaurants.owner_user_id`) est une référence externe vers le service Auth.
- Prix et montants en centimes (`priceCents`, `deliveryFeeCents`..., entiers).
- Données de dev : `src/database/seeds/` (10 restaurants et franchisés aux UUID fixes).
- Dépendances `@nestjs/*` : rester sur des versions publiées en CommonJS (Jest ne charge pas l'ESM).

## Environnement

- `docker compose watch` lance l'API (`api`) et PostgreSQL (`db`) avec rechargement automatique.
- Depuis le conteneur, la base est joignable sur `db:5432` ; depuis l'hôte, sur `localhost:5433`
  (un PostgreSQL local peut occuper 5432).
- Seed : `docker compose exec api npm run seed`.
