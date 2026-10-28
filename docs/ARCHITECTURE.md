# Architecture — Microservice Catalogue

Synthèse du cahier des charges GoodFood appliquée au microservice Catalogue.

## Contexte du projet

GoodFood est une franchise de restauration (150 restaurants en France, Belgique,
Luxembourg ; plus de 80 % du CA en ligne ; environ 1 million de repas livrés par an).
L'application de commande actuelle (ASP.NET/C#, 2005) est remplacée par une
**architecture microservices**, avec une application web, une application d'administration
web et une application mobile React Native.

## Place du Catalogue dans le SI

```
 Web / Admin web / Mobile (React Native)
                │ HTTP
                ▼
        API Gateway (Kong)
                │
   ┌────────────┼──────────────┬──────────────┬───────────────┐
   ▼            ▼              ▼              ▼               ▼
 Auth /      CATALOGUE      Commande       Livraison      Reporting
 Users (C#)  (NestJS)       (NestJS)       (Rust)         Data (C#)
 SQL         SQL            NoSQL          NoSQL          NoSQL
   └────────────┴──────── Event Bus (RabbitMQ / AMQP) ────────┘
```

Principes qui s'appliquent au Catalogue :

- **Base de données dédiée** (PostgreSQL) : aucun autre service n'y accède directement.
- **Exposition via Kong uniquement** : l'API n'est pas appelée directement par les clients.
- **REST** pour les lectures et écritures synchrones (consultation de la carte, administration).
- **Événements RabbitMQ** pour informer les autres services des changements
  (ex. produit modifié, produit indisponible) afin d'éviter des appels synchrones entre services.
- **Authentification déléguée** : les comptes et rôles sont gérés par le service Auth/Utilisateurs.
  Le Catalogue vérifie les jetons et les rôles (`client`, `franchisé`, `administrateur`).

## Périmètre fonctionnel

D'après le cahier des charges, le service gère **les produits et le menu**, avec des
données structurées (d'où le choix d'une base SQL).

Responsabilités du Catalogue :

- Gestion des produits (plats, boissons, desserts) : nom, description, prix, image, allergènes, disponibilité.
- Gestion des catégories et de la carte / des menus.
- Consultation de la carte par les clients (lecture publique, sollicitée lors des pics de commande).
- Administration de la carte par les administrateurs et les franchisés.

Points à arbitrer avec l'équipe (le cahier des charges ne précise pas le service propriétaire) :

- Carte commune au réseau ou carte propre à chaque restaurant franchisé.
- Promotions (« Service pour les franchisés ») : Catalogue ou service dédié.
- Stocks et fournisseurs : Catalogue ou service dédié.

## Exigences non fonctionnelles qui concernent le Catalogue

| ENF    | Exigence                        | Impact pour ce service                                        |
| ------ | ------------------------------- | ------------------------------------------------------------- |
| ENF-01 | Haute disponibilité             | Service sans état, réplicable ; endpoint de santé             |
| ENF-03 | Temps de réponse maîtrisé       | Lecture de la carte rapide (index, pagination, cache possible) |
| ENF-04 | Scalabilité horizontale         | Aucun état en mémoire, configuration par variables d'environnement |
| ENF-05 | Sécurisation des données        | Validation des entrées, secrets hors du code                  |
| ENF-06 | Authentifications / autorisations | Contrôle des rôles sur les routes d'administration          |
| ENF-07 | Maintenabilité du code          | Code lisible, documenté, testé ; lint et format en CI          |
| ENF-08 | Évolutivité fonctionnelle       | Modules NestJS par domaine, contrats d'API versionnés          |
| ENF-11 | Supervision et traçabilité      | Logs structurés, health check, métriques                       |

## Décisions techniques

| Sujet              | Décision                    | Raison                                                   |
| ------------------ | --------------------------- | -------------------------------------------------------- |
| SGBD               | PostgreSQL 17               | Base SQL demandée par le cahier des charges ; open source, robuste |
| Environnement dev  | Docker Compose + `watch`    | Même environnement pour toute l'équipe, rechargement automatique |
| Image de prod      | Dockerfile multi-stage      | Image légère, utilisateur non root                       |

Décisions encore ouvertes : ORM (TypeORM ou Prisma), gestion des migrations,
format des événements RabbitMQ, documentation d'API (OpenAPI/Swagger).
