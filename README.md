# Kadak Chai Co. – #MyChaiBreak AI Campaign Platform

A full-stack web platform for the Kadak Chai Co. **#MyChaiBreak** campaign. AI features (via the Groq API) are planned for a later phase.

> **Status:** Phase 1, frontend UI complete with **mock data**. The backend API, database and AI moderation are not built yet.

---

## Features (Phase 1: frontend)

| Route | Page | What it does |
|-------|------|--------------|
| `/` | Home | Navbar, campaign hero with an animated SVG cup of chai (rising steam, hover lift, reduced-motion aware), about section, "How it works", featured example stories, CTA, footer |
| `/submit` | Story submission | Full name, city, email-or-phone, story (max 300 chars), consent. Live character counter, Zod validation, focus on first error, loading / success / error states |
| `/admin/login` | Admin login | Email + password form with validation (**mock login: any valid email + 6+ char password**) |
| `/admin` | Admin dashboard | Sidebar layout (drawer on mobile), stat cards, status tabs, search, table (cards on mobile). Filters are kept in the URL (`?status=pending&q=pune`) |
| `/admin/submissions/:id` | Submission detail | Story, participant details, AI moderation placeholder panel, approve/reject actions |
| `*` | 404 | "This cup is empty" page |

The site has a custom SVG favicon (`frontend/public/favicon.svg`): a cream chai cup with steam on the brand's amber tile.

All data comes from mock services in `frontend/src/services/`. They return Promises shaped like future API responses, so connecting the backend later only changes those files.

---

## Tech Stack

| Layer      | Technology                                  | Installed version |
|------------|---------------------------------------------|-------------------|
| Frontend   | React, Vite, JavaScript (JSX)               | React 19.3.1, Vite 8.4.1 |
| Routing    | React Router (`react-router-dom`)           | 7.18.7 |
| Styling    | Tailwind CSS (via `@tailwindcss/vite`)      | 4.3.5 |
| Fonts      | Fraunces + Inter (self-hosted via `@fontsource-variable`) | 5.3.0 |
| Backend    | Node.js, Express.js                         | Node 24.16.0 (local), Express 5.3.0 |
| Database   | PostgreSQL + Prisma ORM                     | PostgreSQL 18.7 (local), Prisma 7.10.1 |
| Validation | Zod                                         | 4.6.7 |
| Testing    | Vitest (+ Supertest backend, Testing Library frontend) | Vitest 5.1.2 |
| AI         | Groq API                                    | *later phase* |

Not used by design: TypeScript, Next.js, MongoDB, Firebase.

---

## Architecture

```
Browser ──> React (Vite dev server :5173)
               │  /api/* requests proxied in dev
               ▼
           Express API (:5000) ──> Prisma ORM ──> PostgreSQL
               │
               └──> Groq API (later phase)
```

- **Monorepo, two independent apps:** `frontend/` and `backend/` each have their own `package.json`, dependencies, tests and `.env.example`.
- **Backend layering (planned):** `routes → controllers → services → Prisma`, with Zod schemas in `validators/` and shared Express middleware in `middlewares/`.
- **`app.js` vs `server.js`:** `app.js` builds the Express app and `server.js` only starts listening. Tests import `app.js` directly, with no open port.

### Folder structure

```
Kadak Chai Co/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # datasource + generator only (no models yet)
│   ├── src/
│   │   ├── config/env.js        # Zod-validated environment variables
│   │   ├── routes/index.js      # API routes (currently /api/health)
│   │   ├── controllers/         # request handlers (empty)
│   │   ├── services/            # business logic (empty)
│   │   ├── middlewares/         # Express middleware (empty)
│   │   ├── validators/          # Zod request schemas (empty)
│   │   ├── utils/               # helpers (empty)
│   │   ├── app.js               # Express app (no listen)
│   │   └── server.js            # starts the HTTP server
│   ├── tests/health.test.js
│   ├── prisma.config.js
│   ├── vitest.config.js
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg       # brand favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Button, FormField, Alert, StatusBadge, Logo, Icons, ...
│   │   │   ├── layout/          # Navbar, Footer, PublicLayout, navLinks
│   │   │   ├── home/            # Hero, ChaiCup (animated SVG), CampaignIntro, HowItWorks,
│   │   │   │                    # FeaturedStories, StoryCard, CtaBanner
│   │   │   ├── submission/      # StoryForm, CharacterCounter, SubmissionSuccess
│   │   │   └── admin/           # AdminLayout, ProtectedRoute, StatCard, SubmissionFilters,
│   │   │                        # SubmissionsTable, AiDecisionPanel, StatusActions
│   │   ├── pages/               # one file per route
│   │   ├── services/            # storyService, adminService (MOCK, API-shaped)
│   │   ├── data/                # featuredStories (examples), mockSubmissions
│   │   ├── utils/               # constants, validation (Zod), format, delay
│   │   ├── hooks/  assets/      # (empty)
│   │   ├── App.jsx              # all routes
│   │   ├── main.jsx             # BrowserRouter + fonts
│   │   └── index.css            # Tailwind v4 @theme: chai palette, fonts, animations
│   ├── tests/                   # Vitest + Testing Library (32 tests)
│   ├── index.html
│   ├── vite.config.js           # React + Tailwind plugins, /api proxy, Vitest config
│   └── .env.example
├── ai-logs/                     # exported AI conversations (S1-..., S2-...)
├── README.md
├── DEVELOPMENT_LOG.md
├── AI_USAGE.md
└── AI_SESSIONS.json
```

---

## Local Setup

### Prerequisites
- Node.js 20 or newer (developed on 24.16.0)
- PostgreSQL running locally (developed against 18.7)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # then edit DATABASE_URL etc.
npm run dev                 # http://localhost:5000/api/health
npm test
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env        # optional
npm run dev                 # http://localhost:5173
npm test
npm run build
```

### Scripts

| App      | Script                    | What it does |
|----------|---------------------------|--------------|
| backend  | `npm run dev`             | Start API with `node --watch` (auto-restart) |
| backend  | `npm start`               | Start API |
| backend  | `npm test`                | Run Vitest once |
| backend  | `npm run prisma:generate` | Generate Prisma client |
| backend  | `npm run prisma:migrate`  | Create/apply a dev migration |
| backend  | `npm run prisma:studio`   | Open Prisma Studio |
| frontend | `npm run dev`             | Start Vite dev server |
| frontend | `npm run build`           | Production build to `dist/` |
| frontend | `npm run preview`         | Preview the production build |
| frontend | `npm test`                | Run Vitest once |

---

## Environment Variables

Real values go in `.env` files. These are git-ignored and must never be committed.

### `backend/.env`
| Variable       | Required | Example | Purpose |
|----------------|----------|---------|---------|
| `NODE_ENV`     | no (default `development`) | `development` | Runtime mode |
| `PORT`         | no (default `5000`) | `5000` | API port |
| `CLIENT_URL`   | no (default `http://localhost:5173`) | `http://localhost:5173` | Allowed CORS origin |
| `DATABASE_URL` | yes, once models exist | `postgresql://postgres:pw@localhost:5432/kadak_chai?schema=public` | Prisma connection string |
| `GROQ_API_KEY` | later phase | *(empty)* | Groq API key, server-side only |

### `frontend/.env`
| Variable            | Example | Purpose |
|---------------------|---------|---------|
| `VITE_API_BASE_URL` | `/api`  | API base URL. Everything prefixed `VITE_` is visible in the browser, so never put secrets here. |

---

## Decisions and Reasons

| Decision | Reason |
|----------|--------|
| Separate `frontend/` and `backend/` packages (no workspace tooling) | Easy for beginners to follow. Each app installs, runs and deploys on its own. |
| ES modules (`"type": "module"`) in both apps | One import style across frontend and backend. |
| Express 5 | Current major version. It forwards rejected promises from async handlers to the error handler, so no extra wrapper library is needed. |
| `app.js` / `server.js` split | Lets Supertest test the app without opening a port. |
| Zod validation of env vars at startup | Fails fast with a clear message when config is wrong. |
| Prisma CLI pinned to `7.10.1` | npm's `latest` tag for `prisma` pointed to `8.0.0-rc.40` (a release candidate), which did not match `@prisma/client@7.10.1`. See DEVELOPMENT_LOG. |
| Hand-written `prisma.config.js` instead of `prisma init` | `prisma init` produces a TypeScript config file (project rule: no TS) and adds agent-skill folders (`.agents/`, `.claude/skills/`, `.windsurf/skills/`) that don't belong in this repo. |
| Prisma generated client output in `backend/src/generated/prisma` (git-ignored) | Prisma 7's `prisma-client` generator writes code into the project. It's build output, so it is regenerated rather than committed. |
| Tailwind v4 via `@tailwindcss/vite` | No `tailwind.config.js` or PostCSS config needed. A single `@import "tailwindcss"` does the job. |
| Vite dev proxy for `/api` | Frontend uses relative URLs, avoiding CORS issues in development. |
| Groq key only on the backend | API keys must never reach the browser bundle. |
| React Router with nested layouts (`PublicLayout`, `ProtectedRoute` → `AdminLayout`) | Shared navbar/footer and sidebar are written once. The admin guard sits in one place. |
| Zod also on the frontend | Same validation library as the backend. Schemas live in `utils/validation.js` and can be shared later. Frontend validation is for user experience only; the backend must validate again. |
| Mock services with API-shaped async functions | Pages don't know the data is fake. Only `services/*.js` change when the API is ready. |
| Self-hosted fonts via `@fontsource-variable` | No requests to Google Fonts at runtime (privacy, works offline). |
| Inline SVG icon set (`components/ui/Icons.jsx`) | Avoids an icon library dependency for ~20 icons. |
| Dashboard filters stored in the URL | Filters survive the "Back" button from the detail page and can be shared as links. |
| Mock admin login accepts any valid email/password | No backend exists yet, so there is nothing secure to check against. The UI and login page say clearly that it is demo mode. **This is not security.** |
| AI fields (`aiDecision`, `aiScore`, `aiReason`) already in mock data, shown as placeholders | The detail UI is ready for the Groq phase. The panel states that a person makes the final decision. |
| Brand colours as Tailwind theme tokens (`cream-*`, `chai-*`, `brew-*`) | One place to change the palette, and consistent class names. |
| Hero chai cup drawn as an inline SVG (`ChaiCup.jsx`), not a photo or video | Sharp at every size, ~6 kB of code, no image requests, and it uses the brand colours. Parts of it (steam, surface) can be animated separately. |
| Cup animations use only `transform`, `opacity` and `stroke-dashoffset` (CSS keyframes in `index.css`) | These don't trigger page re-layout; measured at a steady 60 fps. No JavaScript animation loop. |
| `prefers-reduced-motion`: steam stays visible but still | The scene still reads as "hot chai" without movement for users who asked for less motion. |
| SVG favicon only | Supported by current Chrome, Edge and Firefox, and stays sharp at every size. |

---

## Unfinished Work / Known Issues

- **No database models or migrations yet.** Prisma Client is not wired into the app (Prisma 7 also needs a driver adapter such as `@prisma/adapter-pg`, to be added with the first model).
- **No database created yet.** A local `kadak_chai` database has not been created or connected.
- **`npm audit` reports 3 high-severity advisories in the backend**, all from the `effect` package, a transitive dependency of the **dev-only** Prisma CLI (`prisma` → `@prisma/config` → `effect`). The only automatic fix (`npm audit fix --force`) downgrades Prisma to 6.12.0, a breaking change, so it was not applied. Re-check when Prisma publishes a patched release. The frontend audit is clean.
- No linting/formatting (ESLint/Prettier) configured yet.
- **Frontend uses mock data only.** Story submissions are not saved anywhere, and approve/reject changes reset on page reload.
- **Admin login is a UI mock**: no real authentication or authorization. It must be replaced by backend auth before any real use.
- AI moderation panel is a placeholder. The Groq integration is not started.
- No public "story wall" page yet. Home page stories are illustrative examples.
- Production JS bundle is ~402 kB (123 kB gzip). Route-level code splitting has not been done.
- Favicon is SVG only: no `.ico`/PNG fallback or `apple-touch-icon` yet (older Safari and iOS home-screen icons won't show it).
- `ai-logs/S3-claude-code.md` must be exported by the developer from Claude Code (see `ai-logs/README.md`).

---

## Actual Development Hours

| Date | Phase | Time (IST) | Hours | Source |
|------|-------|-----------|-------|--------|
| 2026-12-05 | Phase 0: initialization | 14:03 – ~14:10 (AI session S1) | ~0.12 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: frontend UI | 14:21 – ~14:42 (AI session S2) | ~0.35 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: favicon + hero cup redesign | 14:57 – ~15:08 (AI session S3) | ~0.18 | Timestamps from the Claude Code session and git commits |

**Total so far:** ~0.65 h (AI-assisted sessions only). *The developer should add time spent outside the AI session, e.g. reviewing and testing. Only measured time is recorded here.*
