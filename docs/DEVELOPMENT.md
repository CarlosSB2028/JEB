# Development guide

This repository is a **mirror** of another project. It keeps a copy of the original in sync **and** provides a standardized way to run the app locally with **Docker** (hot-reload for development) or in a **prod-like** mode (built images).

---

## 🔧 Prerequisites

- Docker Desktop (or Docker Engine) + Compose v2
- Git
- Free ports: **3000** (API), **8080** (Frontend dev), **5173** (Frontend preview)

### 🖥️ Installation guide

#### Docker & Compose

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install docker.io docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
# Log out/in to apply group changes
```

**Linux (Fedora 41+):**
```bash
sudo dnf update
# See Fedora docs for up-to-date installation instructions (Fedora 40 vs 41+):
# https://docs.fedoraproject.org/en-US/quick-docs/installing-docker/
sudo dnf install docker-ce-cli containerd docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
# Log out/in to apply group changes
```

### Environment variables (.env)

This project uses a root `.env` file for Docker Compose during local development and a `.env.example` checked into the repo as a template.

- Copy the example to create your local file:

```bash
cp .env.example .env
# edit .env and fill secrets/urls before running compose
```

- The important keys you will usually set are (see `.env.example`):
  - `DATABASE_URL` (e.g. `/data/sqlite/app.sqlite`)
  - `JEB_API_URL` and `JEB_API_KEY` (API used by migration services)
  - `VITE_API_URL` / `PROXY_TARGET` (frontend dev/proxy settings)

- Do NOT commit your local `.env` (it's included in `.gitignore`). For production/CI use secret stores (GitHub Secrets, Docker secrets, Vault, etc.) instead of committing `.env`.

If you prefer separating concerns, you can also create service-specific env files (for example `.env.backend` and `.env.frontend`) and reference them from `docker-compose.yml` via `env_file:`.


**Windows & Mac:**
- Download and install [Docker Desktop](https://www.docker.com/products/docker-desktop/).

#### Git

**Linux (Ubuntu/Fedora):**
```bash
sudo apt install git      # Ubuntu
sudo dnf install git      # Fedora
```

**Windows & Mac:**
- Download and install [Git](https://git-scm.com/downloads).

---

## 🚀 Quick start

### Development mode — hot-reload via Docker

Run Nest (watch) and Vite (HMR) inside containers. Code changes are picked up automatically.

```bash
# from the repository root
mkdir -p backend/data/sqlite
./destroyDB.sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

Frontend (Vite dev): http://localhost:8080

API (Nest): http://localhost:3000

Notes

The frontend proxies API requests (/startups, /events, /partners, /investors, /auth, /users, /news) to http://backend:3000 (the Docker service name).

The SQLite database is persisted at `backend/data/sqlite/app.sqlite` (bind-mounted to `/data/sqlite` inside the container).

### Prod-like mode — built images + Vite preview

Simulates a small "preprod" locally: pre-built frontend served with `vite preview` and API running as production Node.

```bash
docker compose up -d --build
```

Frontend (preview): http://localhost:5173

API (Nest): http://localhost:3000

In prod-like mode the frontend (5173) and API (3000) are served from different origins; enable CORS in Nest if needed:

```ts
// backend/src/main.ts
const app = await NestFactory.create(AppModule);
app.enableCors({ origin: true, credentials: true });
await app.listen(3000);
```

## 🗂️ Project structure

```
backend/                 # NestJS (TypeScript)
  ├─ src/
  ├─ package.json
  └─ data/sqlite/        # <-- local DB file (app.sqlite)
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
docker-compose.yml       # prod-like (built images)
docker-compose.dev.yml   # dev (hot-reload inside containers)
```

## ⚙️ Frontend configuration

The frontend is built with React + TypeScript using Vite.

Optional requirements (when running outside Docker)
Node.js ≥ 16

npm ≥ 8

Installation (outside Docker)

```bash
cd frontend
npm install
```

Useful scripts (outside Docker)

- Dev: `npm run dev` → http://localhost:8080

- Build: `npm run build` → generates `dist/`

- Preview: `npm run preview` → http://localhost:5173

### Vite & proxy

`vite.config.ts` uses an adaptive proxy target:

- Dev Docker: `PROXY_TARGET=http://backend:3000` (set by the dev compose)
- Outside Docker: fallback `http://localhost:3000`

Excerpt:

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

### SCSS styles

`SCSS/index.scss` imports your SCSS files (e.g. `Navigation.scss`).

Import `index.scss` into your components/pages to enable styles.

### Routing (React Router)

Example routes:

- `/HomePage` → `HomePage.tsx`

- `/RegisterPage` → `RegisterPage.tsx`

Add pages under `src/pages`, register routes in `App.tsx`, and add links in `components/Navigation.tsx`.

## ⚙️ Backend configuration

NestJS with TypeORM and SQLite.

Standard DB path: `/data/sqlite/app.sqlite`

Dev: bind-mount `./backend/data/sqlite:/data/sqlite`

Prod-like: same bind-mount to keep local data

Backend scripts (outside Docker)

- Dev watch: `npm run start:dev`

- Build: `npm run build`

- Prod: `npm run start:prod` (runs the compiled build)

These scripts are orchestrated by the compose files when running in Docker.

## 🧰 Useful Docker commands

```bash
# Dev (hot-reload)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build

# Dev logs
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f backend
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f frontend

# Prod-like
docker compose up -d --build

# Stop
docker compose -f docker-compose.yml -f docker-compose.dev.yml down   # dev
docker compose down                                                   # prod-like

# Clean volumes (⚠️ deletes the local DB)
docker compose down -v
```

## 🧯 Troubleshooting

EADDRINUSE :3000
A local process is occupying port 3000. Stop it or map another host port (e.g. `3001:3000`).

ECONNREFUSED 127.0.0.1:3000 from the frontend container
Inside a container `127.0.0.1` refers to the container itself. The proxy must target `http://backend:3000`.

ENOTFOUND backend
Check that the proxy is pointing to the correct Docker service name: `backend`.

EBUSY: rmdir '/app/dist' in dev
Do not mount `/app/dist` as a volume. The provided dev compose does not bind-mount `dist`.

SQLITE_CANTOPEN / ERR_INVALID_ARG_TYPE
Make sure `DATABASE_URL=/data/sqlite/app.sqlite` is defined and the folder is mounted:
`./backend/data/sqlite:/data/sqlite`.