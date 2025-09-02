# Survivor_mirror

This repository is a mirror of another repository. It is used to keep a copy of the original repository in sync with the latest changes.

## Configuration du Frontend

Le frontend est développé avec React et TypeScript, utilisant Vite comme outil de build. Voici les étapes pour le configurer et le lancer.

### Prérequis

- Node.js (v14.0.0 ou supérieur)
- npm (v6.0.0 ou supérieur)

### Installation des dépendances

1. Naviguez vers le dossier frontend:
   ```bash
   cd frontend
   ```

2. Installez les dépendances:
   ```bash
   npm install
   ```

### Structure du projet

```
frontend/
├── node_modules/        # Modules Node.js installés
├── public/              # Fichiers statiques
├── SCSS/                # Fichiers de style SCSS
│   ├── index.scss       # Fichier SCSS principal qui importe tous les autres
│   └── Navigation.scss  # Styles pour la navigation
├── src/
│   ├── components/      # Composants React réutilisables
│   │   └── Navigation.tsx # Barre de navigation
│   ├── pages/           # Composants de page
│   │   ├── HomePage.tsx # Page d'accueil
│   │   └── RegisterPage.tsx    # Deuxième page d'exemple
│   ├── App.tsx          # Composant principal avec routage
│   └── main.tsx         # Point d'entrée
├── index.html           # Page HTML principale
├── package.json         # Dépendances et scripts
├── tsconfig.json        # Configuration TypeScript
├── tsconfig.node.json   # Configuration TS pour Node
└── vite.config.ts       # Configuration Vite
```

### Dépendances principales

- **React**: Bibliothèque UI pour construire l'interface
- **React Router**: Pour la navigation entre les pages
- **TypeScript**: Ajout de typage statique à JavaScript
- **Vite**: Outil de build rapide pour le développement
- **Sass**: Préprocesseur CSS pour des styles plus avancés

### Scripts disponibles

- **Démarrer le serveur de développement**:
  ```bash
  npm run dev
  ```
  L'application sera disponible à l'adresse: http://localhost:8080

- **Compiler pour la production**:
  ```bash
  npm run build
  ```
  Crée une version optimisée dans le dossier `dist/`

- **Prévisualiser la version de production**:
  ```bash
  npm run preview
  ```

### Styles avec SCSS

Les styles sont organisés dans des fichiers SCSS dans le dossier `SCSS/`:
- `index.scss`: Importe tous les autres fichiers SCSS
- `Navigation.scss`: Styles pour la barre de navigation

Pour ajouter de nouveaux styles:
1. Créez un fichier SCSS dans le dossier `SCSS/`
2. Importez-le dans `index.scss`
3. Utilisez les classes dans vos composants

### Routage

Le routage est configuré dans `App.tsx` avec React Router. Actuellement, deux routes sont définies:
- `/HomePage`: Page d'accueil
- `/RegisterPage`: Page d'exemple secondaire

Pour ajouter une nouvelle page:
1. Créez un nouveau composant dans le dossier `pages/`
2. Ajoutez une route dans `App.tsx`
3. Ajoutez un lien dans le composant `Navigation.tsx`