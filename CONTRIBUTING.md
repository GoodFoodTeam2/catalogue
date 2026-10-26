# Contribuer au microservice Catalogue

## Gitflow

Le dépôt suit le modèle **Gitflow**.

| Branche       | Créée depuis | Fusionnée dans      | Rôle                                         |
| ------------- | ------------ | ------------------- | -------------------------------------------- |
| `main`        | —            | —                   | Code en production. Chaque merge = une version taguée |
| `develop`     | `main`       | —                   | Intégration continue du développement        |
| `feature/*`   | `develop`    | `develop`           | Nouvelle fonctionnalité ou chantier technique |
| `release/*`   | `develop`    | `main` et `develop` | Préparation d'une version (stabilisation)    |
| `hotfix/*`    | `main`       | `main` et `develop` | Correctif urgent en production               |

Règles :

- On ne pousse **jamais** directement sur `main` ni sur `develop` : tout passe par une Pull Request.
- Une branche `feature/*` traite un seul sujet et reste courte.
- Nommage : `feature/<sujet-court>`, `release/<x.y.z>`, `hotfix/<sujet-court>`
  (ex. `feature/crud-produits`, `release/0.1.0`, `hotfix/prix-negatif`).
- Les versions suivent [SemVer](https://semver.org/lang/fr/) et sont taguées sur `main` (`v0.1.0`).

### Exemple : nouvelle fonctionnalité

```bash
git switch develop
git pull
git switch -c feature/crud-produits
# ... commits ...
git push -u origin feature/crud-produits
# puis ouvrir une PR feature/crud-produits -> develop
```

## Messages de commit

Format [Conventional Commits](https://www.conventionalcommits.org/fr/) :

```
<type>(<portée optionnelle>): <description courte à l'impératif>
```

Types : `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `build`, `perf`.

Exemples : `feat(produits): ajouter la création de produit`, `fix: corriger le calcul du prix TTC`.

## Pull Requests

Avant d'ouvrir une PR :

```bash
npm run lint
npm run format:check
npm run test
npm run build
```

La CI GitHub Actions rejoue ces étapes sur chaque PR vers `develop` ou `main`.
Une PR doit décrire **quoi** et **pourquoi**, et indiquer comment la tester.
