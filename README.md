# JEB Incubator Platform

A web platform for a startup incubator: a public catalogue of the incubated startups, their news and events, plus private spaces for founders, investors and administrators.
Built in **10 days by a team of 4** during the Epitech "Survivor" pool (3rd year, September 2025).

![Projects catalogue](docs/screenshots/projects.png)

> **Note for Epitech students:** this repository is shared as a portfolio. Copying it for your own project is plagiarism and is punished by the school. The subject and the data provided by Epitech are not included.

## Context

The fictional incubator *JEB* asked for a platform to showcase its startups and connect them with investors and partners.
The original data came from an API provided by Epitech for the project. That API is not public, so this repository ships with an invented demo dataset instead (see [Try it in one command](#try-it-in-one-command)).

## Project requirements

The brief asked for a front end and a back end (technology free) to showcase the incubator's startups, with three areas. The incubator's existing API was to be used **only to import the current data**, which then had to live in our own database with full CRUD, and be refreshed from the API during the transition. The site had to be responsive and accessible (WCAG), and the team had to deliver a backward planning, task assignment and progress tracking, plus a progress demo at the end of the first week.

| Brief | Status in this repository |
|---|---|
| Public area: homepage, startup catalogue and pages, news feed, events calendar | Done |
| Advanced search and filters by sector, maturity **and location** | Search, sector, maturity and sort are done. **There is no location filter.** |
| Admin back office with statistics and entity management | Done (dashboard, CRUD on entities, PDF export). The "recent activity" list returned by the dashboard endpoint is static placeholder data |
| User management with roles (admins, startups, privileged visitors) | Three roles: admin, founder, investor |
| Startup area: profile, messaging with investors, opportunities | Done (real-time messaging with Socket.IO) |
| Import of the API data into our own database, full CRUD | Done (migration services into SQLite) |
| Keep the database up to date with the API | **Partial**: the import runs at start-up (when an API key is set), there is no recurring synchronisation job |
| Responsive and accessible (WCAG) | Responsive layout, light/dark theme. Accessibility was not audited against WCAG, only a few ARIA attributes and image alternatives are present |
| Planning, task assignment, progress tracking, progress demo | Done as project management during the sprint; the missing dashboard and milestone tracking at mid-project are noted below |

Other things in the repository: containerised deployment and a CI pipeline.

## How the requirements evolved

The client side was handled by email with the incubator's project managers, and the scope moved during the sprint. The main points, in order:

- **Week 1 review:** several angles had been explored, so the incubator sent a consolidated, mandatory scope after an alignment meeting: responsive homepage, project catalogue with navigation and filters, dashboard with key statistics, an exportable pitch deck (PDF), CRUD on projects, startups and users, data import from the legacy API stored locally, basic authentication, a basic CI/CD pipeline, a design style guide and a short functional specification. They also fixed the visual identity (a given colour palette, Montserrat for headings, Open Sans for body text) and set a second demo on the Friday of the second week.
- **Clarifying "engagement":** when we asked what engagement meant in the dashboard, the answer was how long people use the site and whether they come back. What I built tracks **views and likes per startup**, not session time or return visits, so that definition is only partly covered.
- **Design feedback:** after we sent screenshots of the front end, the feedback was that too many colours were used at once and the interface looked less professional. We were asked to use the palette more sparingly with more white and grey space, and to send a short video for a more realistic feel.
- **Final demo:** the day before the investor presentation, an afternoon spent with entrepreneurs at the incubator's request cut our availability and the client could not reach us. We apologised and gave a status the same day. The final keynote was aimed at investors: slides, a live demo of homepage, catalogue and dashboard, a summary of the exchanges with the client, and a post-mortem.

What I take from it: a client definition (like "engagement") should be confirmed in writing before building, and unexpected requests from a third party need to be reported to the client immediately, not after they are missed.

## Features

| Area | What it does |
|---|---|
| Catalogue | Startups filtered by sector and maturity, search and sort, detail page with contact and engagement (views, likes) |
| News & events | News feed with detail pages, monthly events calendar |
| Accounts | Sign up, login with JWT, first-login password setup, roles admin / founder / investor |
| Admin dashboard | Platform statistics, charts, entity management, PDF export |
| Founder portal | Startup overview, profile editing, opportunities |
| Messaging | Real-time conversations between users (Socket.IO) |
| Data import | Migration services that pull startups, founders, investors, partners, events and news from the JEB API into SQLite |
| Accessibility | Light / dark theme, responsive layout |

## Screenshots

| | |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Startup page](docs/screenshots/project-detail.png) |
| Home page | Startup detail |
| ![Events](docs/screenshots/events.png) | ![News](docs/screenshots/news.png) |
| Events calendar | News feed |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Founder portal](docs/screenshots/founder-space.png) |
| Admin dashboard | Founder portal |
| ![Messaging](docs/screenshots/messaging.png) | <img src="docs/screenshots/mobile-projects.png" width="220" alt="Mobile view"> |
| Messaging | Mobile layout |

All data in the screenshots is invented.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, SCSS, jsPDF, Socket.IO client |
| Backend | NestJS, TypeScript, TypeORM, SQLite, JWT, bcrypt, Socket.IO |
| DevOps | Docker, Docker Compose (dev with hot reload and prod-like), GitHub Actions (build, lint, test, Docker images) |

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|HTTP :8080| F[React + Vite]
    F -->|REST + JWT :3000| B[NestJS API]
    F <-->|Socket.IO| B
    B --> D[(SQLite)]
    B -.->|import at start-up, optional| J[JEB API]
```

## Repository layout

```
backend/    NestJS API: auth, users, startups, founders, investors, partners, events, news, messages, migration
frontend/   React app: pages, components, SCSS styles
demo/       Invented demo dataset and its loader
docs/       Development guide and screenshots
.github/    CI workflow and issue templates
```

## Try it in one command

Requirements: Docker with Docker Compose.

```bash
docker compose -f docker-compose.demo.yml up --build
```

Then open http://localhost:8080. A seed container fills the database with invented startups, people, news and events.

| Role | Email | Password |
|---|---|---|
| Admin | admin@jeb.demo | demo1234 |
| Founder | founder@jeb.demo | demo1234 |
| Investor | investor@jeb.demo | demo1234 |

Stop and reset with `docker compose -f docker-compose.demo.yml down -v`.

## Getting started (development)

The full guide, with hot reload and the prod-like mode, is in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). Short version:

```bash
cp .env.example .env      # add JWT_SECRET; JEB_API_KEY is optional
docker compose -f docker-compose.dev.yml up --build
```

## Team

| Member | GitHub | Main contributions |
|---|---|---|
| Nolan Papa | [@Nolfews](https://github.com/Nolfews) | Most of the frontend: pages, components, design system in SCSS, dark theme, founder portal |
| Samuel Giret | [@SamGave07](https://github.com/SamGave07) | Backend core: entities, JEB API migration, messaging, documents, engagement |
| Alex Augereau | [@alex172931](https://github.com/alex172931) | Responsive design, About page, charts, professional PDF export |
| Carlos So Buaro | [@CarlosSB2028](https://github.com/CarlosSB2028) | Repository and CI/CD setup, Docker, authentication, data model fixes, integration |

## My contribution

I set up the repository and the delivery pipeline, then worked on authentication and on the integration of everyone's work.

- **Repository and DevOps:** project skeleton, Dockerfiles, development and prod-like Compose files, GitHub Actions workflow (build, lint, tests, Docker images), mirroring to the Epitech repository, issue templates, the development guide.
- **Authentication:** sign up and login endpoints, password hashing, JWT, first-login page for users imported from the JEB API.
- **Data model:** many-to-many relation between founders and startups, fixes in the JEB API migration.
- **Integration:** review and merge of most pull requests (17 merges).

For this portfolio version I also made the API start without the JEB API, added the demo dataset and the one-command launch, and fixed a build error caused by a newer `@nestjs/jwt` release.

## Results and known limitations

- **Technical defense: 22/25.** The evaluators praised the initial brief, the deployment pipeline and the backend integration.
- At the mid-project review the admin dashboard and the milestone tracking were missing, and the style guide and functional specification were only partly done.
- The frontend calls `http://localhost:3000` directly and the API accepts a single origin (`http://localhost:8080`), so the app only runs locally as is. A deployed version would need these URLs moved to configuration.
- Test coverage is minimal (default NestJS end-to-end test only).
- The dashboard counts startups, founders, news and events and shows views and likes per startup. The client's idea of engagement (time on site, returning visitors) is not measured.
- Gaps against the brief: no location filter, no recurring synchronisation with the incubator API, and no formal WCAG audit.

## What I learned

- Setting up CI and containers on day one let four people merge daily without breaking each other's work.
- In a 10-day sprint, the integrator role (reviewing, merging, unblocking) is real work and needs to be planned, not squeezed in.
- An external API that the whole app depends on at start-up is a single point of failure: imports should be optional and fault tolerant.
