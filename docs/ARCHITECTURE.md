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

GoodFood est le nom de l'application ; les restaurants franchisés ont chacun leur propre
nom et leur propre carte, à la manière d'une plateforme comme Uber Eats.

Responsabilités du Catalogue :

- Référentiel géographique : pays et villes.
- Fiche des restaurants : nom, description, adresse, coordonnées GPS, horaires,
  types de cuisine, conditions de livraison (frais, minimum de commande, temps de préparation).
- Carte de chaque restaurant : catégories, produits, prix, allergènes, disponibilité,
  options personnalisables (cuisson, suppléments, sauces...).
- Fournisseurs de chaque restaurant (« Service pour les franchisés »).
- Ingrédients achetés auprès de ces fournisseurs, leur stock et les ingrédients de chaque plat,
  avec une alerte quand le stock est bas.
- Consultation par les clients (lecture publique, sollicitée lors des pics de commande).
- Administration de la carte par chaque franchisé (back-office) et par les administrateurs.

Décisions prises :

- **Chaque restaurant a sa propre carte** : ses catégories, ses produits, ses prix.
  Dans le back-office, un franchisé ne voit et ne modifie que son restaurant.
- **Le franchisé est une référence externe** : `restaurants.owner_user_id` pointe vers un
  utilisateur du service Auth, sans clé étrangère.
- **Back-office réservé aux administrateurs et aux franchisés** : un franchisé ne gère que
  le restaurant dont il est propriétaire. Le Catalogue vérifie le jeton du microservice Auth
  (JWT HS256 signé avec la clé partagée `JWT_SIGNING_KEY`, claims `sub`, `role`, `iss`, `aud`),
  comme les autres services et Kong ; vérification limitée au module `src/auth/`.
- **Pays et villes appartiennent au Catalogue**, qui porte les restaurants. Les autres services
  les obtiennent par l'API ou les événements.
- **Les fournisseurs appartiennent à un restaurant** : il n'y a pas de référentiel commun au
  réseau. Chaque franchisé saisit ou importe (CSV) ses propres fournisseurs. Un fournisseur
  n'est pas relié directement aux plats : les fournisseurs d'un plat se déduisent de ses
  ingrédients, ce qui évite deux listes à tenir à jour qui pourraient se contredire.
- **Un ingrédient appartient à un fournisseur** : le franchisé le crée depuis la fiche du
  fournisseur, avec son stock. Un plat référence des ingrédients de son restaurant, sans
  pouvoir les modifier. Le stock se compte **en pièces**, une pièce permettant de faire un
  plat ; il est saisi à la main et n'est pas décrémenté par les commandes. En dessous de
  **5**, le stock est **bas** ; à 0, l'ingrédient est **en rupture**.
- **Hors périmètre** : utilisateurs, avis et notes, décompte automatique des stocks, commandes,
  fermetures exceptionnelles (pourront venir plus tard).

Point encore à arbitrer : promotions (« Service pour les franchisés ») dans le Catalogue
ou dans un service dédié.

## Modèle de données

```mermaid
erDiagram
  countries ||--o{ cities : contient
  cities ||--o{ restaurants : accueille
  restaurants ||--o{ opening_hours : ouvre
  restaurants }o--o{ cuisine_types : "restaurant_cuisine_types"
  restaurants ||--o{ menu_categories : organise
  menu_categories ||--o{ products : regroupe
  products }o--o{ allergens : "product_allergens"
  products ||--o{ product_options : personnalise
  product_options ||--o{ option_choices : propose
  restaurants ||--o{ suppliers : référence
  suppliers ||--o{ ingredients : fournit
  products }o--o{ ingredients : "product_ingredients"
```

| Table                      | Rôle                                                       | Points clés |
| -------------------------- | ---------------------------------------------------------- | ----------- |
| `countries`                | Pays                                                       | `iso_code` ISO 3166-1 alpha-2 (unique), `currency_code` ISO 4217 |
| `cities`                   | Villes                                                     | `timezone` IANA ; unique (`country_id`, `name`) |
| `restaurants`              | Fiche restaurant                                           | `slug` unique, téléphone E.164, `price_range` 1 à 3, frais en centimes, `owner_user_id` externe |
| `opening_hours`            | Créneaux hebdomadaires                                     | `day_of_week` ISO 8601 (1 = lundi), `opens_at` < `closes_at`, plusieurs créneaux par jour |
| `cuisine_types`            | Types de cuisine communs (Burgers, Italienne...)           | `slug` unique, liés aux restaurants par `restaurant_cuisine_types` |
| `menu_categories`          | Sections de la carte d'un restaurant                       | unique (`restaurant_id`, `name`) |
| `products`                 | Produits                                                   | `price_cents` ≥ 0, `is_available` (faux = rupture), unique (`category_id`, `name`) |
| `allergens`                | 14 allergènes réglementaires                               | rempli par migration ; liés aux produits par `product_allergens` |
| `product_options`          | Option d'un produit (« Cuisson », « Suppléments »)         | `label`, `description`, `min_selections` ≤ `max_selections`, au moins un choix |
| `option_choices`           | Choix d'une option (« À point », « Bacon »)                | `label`, `price_delta_cents` ≥ 0, `is_available` |
| `suppliers`                | Fournisseur d'un restaurant                                | unique (`restaurant_id`, `name`), `contact_name`, `email`, téléphone E.164, `notes` |
| `ingredients`              | Ingrédient acheté à un fournisseur, avec son stock         | unique (`supplier_id`, `name`), `stock_quantity` ≥ 0 en pièces (une pièce = un plat) ; liés aux produits par `product_ingredients` |

Conventions :

- Clé primaire `id` en **UUID v7** (RFC 9562), générée par l'application
  (`src/common/uuid-v7.ts`) : identifiants uniques entre services et triés par date de création.
- Clés étrangères nommées `<entité>_id` ; tables de liaison à clé primaire composée.
- Colonnes `created_at` / `updated_at` (`timestamptz`) sur toutes les tables d'entités.
- Prix et montants **en centimes** (entier) pour éviter les erreurs d'arrondi.
- Le restaurant d'un produit se déduit de sa catégorie (pas de `restaurant_id` en double).
- Suppressions : les données propres à un restaurant (horaires, carte, options, fournisseurs,
  ingrédients) sont supprimées en cascade ; une ville, un pays, une catégorie, un fournisseur
  ou un ingrédient encore utilisés ne peuvent pas être supprimés.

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
| API                | REST versionnée (`/v1`), lecture seule pour les clients | Contrats stables pour le front et Kong (ENF-08) |
| Documentation d'API | OpenAPI / Swagger (`/docs`), générée depuis les DTO | Toujours à jour, testable par le front |
| Recherche de produits | PostgreSQL : `unaccent` + `pg_trgm` | Recherche par nom sans accents et tolérante aux fautes, sans infrastructure supplémentaire |

Décision encore ouverte : format des événements RabbitMQ.

## Consultation par les clients

- Le Catalogue renvoie les produits d'un restaurant **sans les trier ni les regrouper** :
  le front les regroupe par catégorie et les affiche.
- **Liste des restaurants** (`GET /v1/restaurants`) : restaurants actifs, paginés côté serveur
  (`page`, `limit` ≤ 100, 20 par défaut ; réponse `items`, `total`, `page`, `limit`), triés par
  nom. Avec `latitude` et `longitude`, le tri se fait côté serveur par distance à vol d'oiseau
  (haversine en SQL, sans PostGIS : suffisant pour 150 restaurants, à revoir si le réseau grossit)
  et chaque restaurant porte `distanceKm`. Le tri précède la pagination. Avec `search`, un restaurant est renvoyé si son nom **ou**
  le nom d'un de ses produits (catégories actives) correspond, avec les mêmes règles de recherche
  que pour les produits ; la réponse ne précise pas quel plat correspond.
- La recherche de produits porte **uniquement sur le nom** du produit. Un produit correspond si son nom
  contient le texte saisi (sans accents ni casse) ou, à partir de 4 caractères, s'il lui
  ressemble assez (`word_similarity` de `pg_trgm` ≥ 0,5, seuil calibré sur le seed).
- La fiche détaillée d'un produit expose ses `options` (`label`, `description`,
  `minSelections`, `maxSelections`) et leurs `choices` (`label`, supplément, disponibilité)
  pour que le front construise le formulaire.
  L'envoi du choix du client relève d'un autre microservice.

## Gestion par les franchisés (back-office)

- **Accès** : routes `/v1/back-office/...`, réservées aux rôles `admin` (tous les
  restaurants) et `franchisee` (uniquement le restaurant dont il est `owner_user_id`).
  Contrôle par trois guards : jeton valide (401), rôle (403), accès au restaurant (403/404).
  Jeton du microservice Auth (HS256, rôles `Admin`, `Franchise`, `Client`), vérifié dans
  `src/auth/`.
- **Routes séparées de la consultation** : le back-office voit aussi les catégories
  désactivées et les restaurants inactifs, et exige un jeton, alors que la consultation est
  publique. Les deux s'appuient sur la même requête (`ProductsService`), paramétrée par
  `includeInactiveCategories`.
- **Liste des restaurants gérés** (`GET /v1/back-office/restaurants`) : paginée comme la liste
  publique (`items`, `total`, `page`, `limit`), triée par nom, pour alimenter le tableau de
  l'administrateur ; un franchisé n'y voit que le sien.
- **Restaurants** : `POST` et `DELETE` réservés aux administrateurs ; `PATCH` à l'administrateur
  ou au franchisé propriétaire, qui ne peut pas modifier `slug`, `ownerUserId` ni `isActive`
  (403). Un franchisé n'atteint jamais le restaurant d'un autre (403). Le slug se déduit du nom
  s'il est absent ; un doublon renvoie 409. Types de cuisine et horaires se remplacent en bloc.
  La suppression est définitive et emporte horaires, carte, fournisseurs et ingrédients (les
  produits sont supprimés d'abord, leurs liens avec les ingrédients étant protégés par
  `RESTRICT`) ; la désactivation (`isActive: false`) la remplace quand on veut garder les données.
  Les villes et types de cuisine nécessaires aux formulaires se lisent sur `GET /v1/cities` et
  `GET /v1/cuisine-types` (publics).
- **Catégories et produits** : création, modification, suppression. Un nom en doublon
  renvoie 409 (contraintes d'unicité en base). Une catégorie qui contient des produits ne
  peut pas être supprimée. **Désactiver un produit** = le passer en rupture
  (`isAvailable: false`) ; la **suppression** est définitive.
- **Options** : une option et ses choix se gèrent **en bloc** (`POST`, `PUT`, `DELETE`).
  Le `PUT` compare les choix envoyés aux choix existants dans une transaction : les
  identifiants des choix conservés ne changent pas, ce qui protège les paniers du
  microservice Commande. Une option a toujours au moins un choix. L'ordre des choix n'est
  pas garanti (pas de position stockée).
- **Fournisseurs** : création, modification, suppression (nom en doublon : 409). Les
  fournisseurs d'un plat et les plats d'un fournisseur sont en lecture seule, déduits des
  ingrédients.
- **Import CSV des fournisseurs** : **création uniquement**, jamais de mise à jour ni de
  suppression. Chaque ligne est validée comme une création ; un nom déjà existant ou en
  doublon dans le fichier est une erreur. L'import est **tout ou rien** (une transaction) :
  à la moindre erreur, rien n'est créé et la réponse liste les erreurs par numéro de ligne.
- **Ingrédients et stocks** : création, modification (dont le stock) et suppression depuis
  un fournisseur (nom en doublon chez ce fournisseur : 409 ; ingrédient utilisé par des
  plats : 409 ; fournisseur qui a encore des ingrédients : 409). La liste des ingrédients du
  restaurant indique l'état du stock (`ok`, `low`, `out_of_stock`) et peut être filtrée sur
  les stocks bas pour les alertes du front. Un plat se voit associer des ingrédients de son
  restaurant (liste remplacée en bloc) ; depuis le plat, on lit leur stock sans pouvoir les
  modifier.

Évolutions identifiées :

- **Cache HTTP** des routes de consultation (`Cache-Control`) pour absorber les pics de
  charge : tâche [SCRUM-140](https://goodfood-25-2.atlassian.net/browse/SCRUM-140).
- **Elasticsearch** : écarté pour la recherche dans la carte d'un restaurant (quelques
  dizaines de produits, PostgreSQL suffit). À reconsidérer pour une recherche **globale**
  (tous les restaurants, proximité, autocomplétion), au prix d'un service supplémentaire
  et d'une synchronisation PostgreSQL → Elasticsearch.
