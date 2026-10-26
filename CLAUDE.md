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

## Environnement

- `docker compose watch` lance l'API (`api`) et PostgreSQL (`db`) avec rechargement automatique.
- Depuis le conteneur, la base est joignable sur `db:5432` ; depuis l'hôte, sur `localhost:5432`.
