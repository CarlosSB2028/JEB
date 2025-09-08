# Survivor_mirror

This repository is a **mirror** of another project. It keeps a copy of the original in sync **and** provides a standardized way to run the app locally with **Docker** (hot-reload in dev) or in **prod-like** mode (built images).

---

## 🔧 Prérequis

- Docker Desktop (ou Docker Engine) + Compose v2
- Git
- Ports libres : **3000** (API), **8080** (Front dev), **5173** (Front preview)

---

## 🚀 Démarrage rapide

### Mode Développement — *hot-reload via Docker*

Lance **Nest (watch)** et **Vite (HMR)** dans des conteneurs. Toute modification de code est prise en compte automatiquement.

```bash
# depuis la racine du repo
mkdir -p backend/data/sqlite
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

Front (Vite dev) : http://localhost:8080

API (Nest) : http://localhost:3000

Notes

Le front proxifie les appels API (/startups, /events, /partners, /investors, /auth, /users, /news) vers http://backend:3000 (nom de service Docker).

La base SQLite est persistée dans backend/data/sqlite/app.sqlite (bind-mount vers /data/sqlite dans le conteneur).

### Mode Prod-like — images buildées + vite preview

Simule une “préprod” locale simple : front pré-compilé (vite preview) + API en Node prod.

```bash
docker compose up -d --build
```

Front (preview) : http://localhost:5173

API (Nest) : http://localhost:3000

En prod-like, le front (5173) et l’API (3000) sont sur des origines différentes. Activez CORS côté Nest si nécessaire :

```ts
// backend/src/main.ts
const app = await NestFactory.create(AppModule);
app.enableCors({ origin: true, credentials: true });
await app.listen(3000);
```

## 🗂️ Structure du projet

```
backend/                 # NestJS (TypeScript)
  ├─ src/
  ├─ package.json
  └─ data/sqlite/        # <-- fichier DB local (app.sqlite)
frontend/                # Vite / React / TypeScript
  ├─ public/
  ├─ SCSS/
  │   ├─ index.scss
  │   └─ Navigation.scss
  ├─ src/
  │   ├─ components/
  │   │   └─ Navigation.tsx
  │   ├─ pages/
  │   │   ├─ HomePage.tsx
  │   │   └─ RegisterPage.tsx
  │   ├─ App.tsx
  │   └─ main.tsx
  ├─ index.html
  ├─ package.json
  ├─ tsconfig*.json
  └─ vite.config.ts
docker-compose.yml       # prod-like (images buildées)
docker-compose.dev.yml   # dev (hot-reload dans les conteneurs)
```

## ⚙️ Configuration Frontend

Le frontend est développé avec React + TypeScript, buildé avec Vite.

Prérequis (exécution hors Docker, facultatif)
Node.js ≥ 16

npm ≥ 8

Installation (hors Docker)

```bash
cd frontend
npm install
```

Scripts utiles (hors Docker)

- Dev : `npm run dev` → http://localhost:8080

- Build : `npm run build` → génère `dist/`

- Preview : `npm run preview` → http://localhost:5173

### Vite & Proxy

`vite.config.ts` utilise une cible de proxy adaptative :

- Dev Docker : `PROXY_TARGET=http://backend:3000` (défini via compose dev)
- Hors Docker : fallback `http://localhost:3000`

Extrait :

```ts
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.PROXY_TARGET || 'http://localhost:3000';
  const prox = (t: string) => ({ target: t, changeOrigin: true });

  return {
    plugins: [react()],
    server: {
      port: 8080,
      proxy: {
        '/startups':  prox(target),
        '/events':    prox(target),
        '/partners':  prox(target),
        '/investors': prox(target),
        '/auth':      prox(target),
        '/users':     prox(target),
        '/news':      prox(target),
      },
    },
  };
});
```

### Styles SCSS

`SCSS/index.scss` importe vos fichiers SCSS (ex. `Navigation.scss`).

Importez `index.scss` dans vos composants/pages pour appliquer les styles.

### Routage (React Router)

Routes exemples :

- `/HomePage` → `HomePage.tsx`

- `/RegisterPage` → `RegisterPage.tsx`

Ajoutez vos pages dans `src/pages`, déclarez les routes dans `App.tsx`, et ajoutez des liens dans `components/Navigation.tsx`.

## ⚙️ Configuration Backend

NestJS avec TypeORM et SQLite.

Chemin DB standardisé : `/data/sqlite/app.sqlite`

Dev : bind-mount `./backend/data/sqlite:/data/sqlite`

Prod-like : même bind-mount pour conserver vos données locales

Scripts backend (hors Docker)

- Dev watch : `npm run start:dev`

- Build : `npm run build`

- Prod : `npm run start:prod` (exécute le build compilé)

En Docker, ces scripts sont orchestrés par les fichiers compose.

## 🧰 Commandes Docker utiles

```bash
# Dev (hot-reload)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build

# Logs dev
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f backend
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f frontend

# Prod-like
docker compose up -d --build

# Arrêt
docker compose -f docker-compose.yml -f docker-compose.dev.yml down   # dev
docker compose down                                                   # prod-like

# Nettoyer volumes (⚠️ supprime la DB locale)
docker compose down -v
```

## 🧯 Dépannage

EADDRINUSE :3000
Un process local occupe déjà le port 3000. Arrêtez-le ou mappez un autre port (ex. `3001:3000`).

ECONNREFUSED 127.0.0.1:3000 dans le front Docker
Dans un conteneur, 127.0.0.1 = le conteneur lui-même. Le proxy doit viser `http://backend:3000`.

ENOTFOUND backend
Vérifiez que le proxy cible bien le nom de service Docker : `backend`.

EBUSY: rmdir '/app/dist' en dev
Ne montez pas `/app/dist` en volume. Le compose dev fourni n’applique aucun bind sur dist.

SQLITE_CANTOPEN / ERR_INVALID_ARG_TYPE
Assurez-vous que `TYPEORM_DATABASE=/data/sqlite/app.sqlite` est défini et que le dossier est monté :
`./backend/data/sqlite:/data/sqlite`.