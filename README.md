# 3REACT Book Discovery App

Une application React pour découvrir et rechercher des livres en utilisant les API OpenLibrary et Wikipedia.

## Fonctionnalités

- **Recherche simple** de livres
- **Recherche avancée** avec filtres
- **Pages détaillées** pour chaque livre
- **Design responsive** 
- **Tests unitaires** avec Vitest
- **Construction moderne** avec Vite et React 19

## Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** 
- **npm** ou **yarn** (npm est inclus avec Node.js)

Vérifiez votre installation :
```bash
node --version
npm --version
```

## Installation

### Cloner le projet

```bash
git clone <url-du-repo>
cd 3REACT
```

### Installer les dépendances

```bash
npm install
```

Cela installera toutes les dépendances nécessaires listées dans `package.json`.

## Lancer le projet

### Mode développement

Pour démarrer le serveur de développement :

```bash
npm run dev
```

Le serveur démarre généralement sur `http://localhost:5173`

### Build pour la production

Pour compiler le projet pour la production :

```bash
npm run build
```

Les fichiers compilés seront dans le dossier `dist/`

### Prévisualisation du build

Pour prévisualiser le build de production en local :

```bash
npm run preview
```

## Tests

### Lancer les tests en mode watch

```bash
npm run test
```

### Lancer les tests une seule fois

```bash
npm run test:run
```

### Interface UI pour les tests

```bash
npm run test:ui
```

### Vérifier la couverture de tests

```bash
npm run test:coverage
```

## Linting

Vérifier la qualité du code avec ESLint :

```bash
npm run lint
```

## Structure du projet

```
src/
├── app/
│   ├── providers.tsx      # Providers React
│   └── router.tsx         # Configuration des routes
├── pages/
│   ├── HomePage.tsx       # Page d'accueil
│   ├── SearchPage.tsx     # Recherche simple
│   ├── AdvancedSearchPage.tsx  # Recherche avancée
│   ├── BookPage.tsx       # Détails du livre
│   ├── NotFoundPage.tsx   # Page 404
│   └── layout/
│       └── Layout.tsx     # Layout principal
├── components/
│   ├── BookCard.tsx       # Carte livre
│   ├── Pagination.tsx     # Pagination
│   ├── Header.tsx         # En-tête
│   ├── Footer.tsx         # Pied de page
│   └── ...
├── services/
│   ├── openlibrary.ts     # API OpenLibrary
│   └── wikipedia.ts       # API Wikipedia
├── styles/
│   └── *.css              # Fichiers CSS
└── types/
    └── index.ts           # Types TypeScript
```

## Stack technique

- **React** 19.2.0 - Bibliothèque UI
- **TypeScript** - Langage typé
- **Vite** - Bundler et serveur dev
- **React Router** - Routage
- **TanStack Query** - Gestion des données async
- **Axios** - Client HTTP
- **Vitest** - Framework de test
- **ESLint** - Linter de code

## Dépendances principales

- `react` et `react-dom` - Framework React
- `react-router` - Routage des pages
- `@tanstack/react-query` - Gestion des requêtes API
- `axios` - Client HTTP pour les appels API
- `lucide-react` - Bibliothèque d'icônes

## Premiers pas

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

3. **Ouvrir dans le navigateur**
   Visitez `http://localhost:5173`

4. **Commencer à développer**
   Les modifications sont appliquées en temps réel avec le hot-reload

## Commandes disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement |
| `npm run test` | Lance les tests en mode watch |
| `npm run test:run` | Lance les tests une seule fois |
| `npm run test:ui` | Affiche l'interface UI des tests |
| `npm run test:coverage` | Affiche la couverture des tests |

## Support

En cas de problème :
1. Vérifiez que vous avez la bonne version de Node.js
2. Supprimez `node_modules/` et `package-lock.json`, puis exécutez `npm install`