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
- Gestion des catégories de la carte.
- Consultation de la carte par les clients (lecture publique, sollicitée lors des pics de commande).
- Administration de la carte par chaque franchisé (back-office) et par les administrateurs.

Décisions prises :

- **Chaque restaurant a sa propre carte** : ses catégories, ses produits, ses prix.
  Dans le back-office, un franchisé ne voit et ne modifie que la carte de son restaurant.
- **Le restaurant est une référence externe** : le Catalogue ne stocke que `restaurant_id`
  (UUID), sans clé étrangère. Les informations du restaurant (nom, adresse, identifiants
  du franchisé) vivent dans un autre service.
- **Stocks et fournisseurs** ne font pas partie du Catalogue. Le modèle ne leur ferme pas
  la porte : un futur service pourra référencer `products.id` et `restaurant_id`.

Point encore à arbitrer : promotions (« Service pour les franchisés ») dans le Catalogue
ou dans un service dédié.

## Modèle de données

```
categories                         products
──────────────────────             ───────────────────────────────
id            uuid  PK             id             uuid  PK
restaurant_id uuid  (externe) ◄─┐  restaurant_id  uuid  (externe)
name          varchar(100)      │  category_id    uuid  FK → categories.id
description   text              └─ name           varchar(150)
position      int                  description    text
created_at    timestamptz          price_cents    int   (TTC, ≥ 0)
updated_at    timestamptz          allergens      allergen[]  (14 allergènes UE)
                                   is_vegetarian  bool
UNIQUE (restaurant_id, name)       is_available   bool  (faux = rupture)
                                   image_url      varchar(500)
                                   created_at / updated_at
                                   UNIQUE (restaurant_id, name)
```

- Les prix sont stockés **en centimes** (entier) pour éviter les erreurs d'arrondi.
- Toutes les lectures filtrent par `restaurant_id` (indexé sur les deux tables).
- Une catégorie qui contient des produits ne peut pas être supprimée (`ON DELETE RESTRICT`).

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
| ORM                | TypeORM (`@nestjs/typeorm`) | Intégration officielle NestJS, entités en classes        |
| Évolution du schéma | Migrations TypeORM versionnées | Schéma reproductible, `synchronize` désactivé       |
| Environnement dev  | Docker Compose + `watch`    | Même environnement pour toute l'équipe, rechargement automatique |
| Image de prod      | Dockerfile multi-stage      | Image légère, utilisateur non root                       |

Décisions encore ouvertes : format des événements RabbitMQ, documentation d'API
(OpenAPI/Swagger).
