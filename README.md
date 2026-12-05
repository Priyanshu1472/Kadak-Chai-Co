# Kadak Chai Co. – #MyChaiBreak AI Campaign Platform

A full-stack web platform for the Kadak Chai Co. **#MyChaiBreak** campaign. Submitted chai stories are moderated by AI through the Groq API.

> **Status:** AI moderation phase. Story submissions are saved to a **local PostgreSQL** database and **moderated automatically by AI (Groq)**. Approved stories can be read publicly by slug; rejected ones never appear. If the AI fails, the story is kept as `pending_review`. The admin dashboard still uses **mock data**, and there is no admin authentication yet.

---

## Features

### Frontend

| Route | Page | What it does |
|-------|------|--------------|
| `/` | Home | Navbar, campaign hero with an animated SVG cup of chai (rising steam, hover lift, reduced-motion aware), about section, "How it works", featured example stories, CTA, footer |
| `/submit` | Story submission | Full name, city, email-or-phone, story (max 300 chars), consent. Live character counter, Zod validation, focus on first error, loading / success / error states. **Sends the story to `POST /api/entries`**; the success screen shows the entry's public slug as the reference. |
| `/admin/login` | Admin login | Email + password form with validation (**mock login: any valid email + 6+ char password**) |
| `/admin` | Admin dashboard | Sidebar layout (drawer on mobile), stat cards, status tabs, search, table (cards on mobile). Filters are kept in the URL. **Mock data.** |
| `/admin/submissions/:id` | Submission detail | Story, participant details, AI moderation placeholder panel, approve/reject actions. **Mock data.** |
| `*` | 404 | "This cup is empty" page |

The site has a custom SVG favicon (`frontend/public/favicon.svg`).

### Backend API

Base URL in development: `http://localhost:5000/api` (the frontend reaches it through the Vite proxy at `/api`).

| Method & path | Purpose | Success | Errors |
|---------------|---------|---------|--------|
| `GET /api/health` | API is running | `200 { status: "ok" }` | – |
| `POST /api/entries` | Submit a story; AI moderation runs automatically | `201 { entry: { slug, status, createdAt }, message }`, where `status` is `approved`, `rejected` or `pending_review` (`pending` only if saving the AI result failed) | `400` validation / invalid JSON, `409` conflict, `413` body too large, `429` rate limit, `503` database unavailable, `500` unexpected |
| `GET /api/entries/:slug` | Read an **approved** story publicly | `200 { entry: { slug, displayName, city, story, category, caption, createdAt } }` | `400` invalid slug, `404` missing / pending / pending_review / rejected (same response, nothing leaks) |

**`POST /api/entries` request body**
```json
{
  "fullName": "Ananya Rao",
  "city": "Pune",
  "contact": "ananya@example.com",
  "story": "A cutting chai at the tapri fixed my whole Monday.",
  "consent": true
}
```
- `contact`: an email (stored lower-case) or an Indian mobile number (stored as `+91XXXXXXXXXX`); `contactType` is set by the server.
- `story`: 20–300 characters after trimming; control characters are removed.
- `consent` must be `true`.
- Any other fields (e.g. `status`, `aiDecision`, `slug`) are **ignored**, so clients cannot approve their own entries.

**Error format** (all errors):
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Please check the highlighted fields.", "details": { "contact": "Enter a valid email or 10-digit mobile number." } } }
```

**Privacy:** public responses never include contact details, consent data, status, or the AI's decision and reason (only the public `category` and `caption`). The display name is shortened ("Ananya R."), and slugs use only the first name and city plus a random suffix (`ananya-pune-k3x9q2`).

**Security middleware:** `helmet` (security headers), CORS limited to `CLIENT_URL`, a 10 kB JSON body limit, a per-IP submission rate limit (`SUBMISSION_RATE_LIMIT` per 15 min), and a central error handler that never sends stack traces, SQL or connection strings to clients.

### AI moderation (`backend/src/services/moderationService.js`)

Runs automatically on every `POST /api/entries`:

1. The validated story is **saved first** (status `pending`), so it can never be lost.
2. **Only the story text** is sent to the AI (no name, city or contact), as a JSON string, with a system prompt that tells the model to treat it as data and ignore instructions inside it.
3. The AI must answer with JSON:

   | Field | Allowed values |
   |-------|----------------|
   | `decision` | `approved` or `rejected` |
   | `reason` | short explanation (1–300 chars) |
   | `category` | `funny`, `nostalgic`, `wholesome` or `other` |
   | `caption` | max **12 words** (required when approved, empty when rejected) |

4. The answer is **validated with Zod**. Unknown fields are dropped.
5. The result is saved: `status` = the decision, `aiStatus = completed`, `aiDecision` (`approve`/`reject`), `aiReason`, `aiCategory`, `aiCaption`, `aiModel`, `aiReviewedAt`.

| Situation | Result |
|-----------|--------|
| AI approves | `approved` → public at `GET /api/entries/:slug` |
| AI rejects | `rejected` → never public |
| Groq HTTP error (401, 429, 5xx …), network error, timeout (`GROQ_TIMEOUT_MS`), non-JSON or invalid answer, missing key | `pending_review`, `aiStatus = failed`, `aiReason` says why (e.g. `timeout`, `HTTP 429`). The user still gets 201. |

- **Model:** `openai/gpt-oss-20b` by default (a Groq production model that supports strict JSON-schema output). Change it with `GROQ_MODEL`; models without JSON-schema support automatically use plain JSON mode.
- **`MOCK_AI=true`:** a local rule-based moderator (no network, no key). It rejects links, emails, phone numbers and a few blocked words, and picks a category from keywords. Automated tests always use it.
- **Logs** contain only the failure type (e.g. `[moderation] AI moderation failed: timeout`), never the API key, the story or the raw AI output.

#### Groq configuration
1. Create an API key at https://console.groq.com/keys.
2. Put it in `backend/.env` (git-ignored), **never** in `.env.example` or code:
   ```
   MOCK_AI=false
   GROQ_API_KEY=<your key>
   GROQ_MODEL=openai/gpt-oss-20b
   GROQ_TIMEOUT_MS=10000
   ```
3. Restart the backend. If `MOCK_AI=false` and the key is missing, the server refuses to start with a clear message.
4. To work without a key, set `MOCK_AI=true`.

---

## Tech Stack

| Layer      | Technology                                  | Installed version |
|------------|---------------------------------------------|-------------------|
| Frontend   | React, Vite, JavaScript (JSX)               | React 19.3.1, Vite 8.4.1 |
| Routing    | React Router (`react-router-dom`)           | 7.18.7 |
| Styling    | Tailwind CSS (via `@tailwindcss/vite`)      | 4.3.5 |
| Fonts      | Fraunces + Inter (self-hosted via `@fontsource-variable`) | 5.3.0 |
| Backend    | Node.js, Express.js                         | Node 24.16.0 (local), Express 5.3.0 |
| Database   | PostgreSQL (local only) + Prisma ORM        | Server **PostgreSQL 19.0** (local; `psql` client 18.7 via Scoop), Prisma 7.10.1, `@prisma/adapter-pg` 7.10.1, `pg` 8.23.1 |
| Validation | Zod                                         | 4.6.7 |
| Security   | helmet, cors, express-rate-limit            | helmet 8.3.0, express-rate-limit 8.7.5 |
| Testing    | Vitest (+ Supertest backend, Testing Library frontend) | Vitest 5.1.2 |
| AI         | Groq API (called with Node's built-in `fetch`, no SDK) | model `openai/gpt-oss-20b` (configurable) |

Not used by design: TypeScript, Next.js, MongoDB, Firebase, any cloud database (Neon, Supabase, …).

---

## Architecture

```
Browser ──> React (Vite dev server :5173)
               │  /api/* requests proxied in dev
               ▼
           Express API (:5000)
             routes → validate (Zod) → controllers → services → Prisma ──> local PostgreSQL
                                                       │
                                                       └─> moderationService ──> Groq API (or local mock when MOCK_AI=true)
```

- **Monorepo, two independent apps:** `frontend/` and `backend/` each have their own `package.json`, dependencies, tests and `.env.example`.
- **Backend layering:** `routes` declare URLs and middleware, `middlewares/validate.js` runs the Zod schema, `controllers` shape HTTP responses, `services` hold business logic and talk to Prisma, and `middlewares/errorHandler.js` turns every error into the JSON error format.
- **`app.js` vs `server.js`:** `createApp()` builds the Express app (tests use it directly); `server.js` only listens and disconnects Prisma on shutdown.

### Data model (`backend/prisma/schema.prisma` → table `entries`)

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | primary key |
| `slug` | varchar(80), **unique** | public identifier |
| `fullName`, `city` | varchar(60), varchar(50) | |
| `contact`, `contactType` | varchar(254), enum `email`/`phone` | private |
| `story` | varchar(300) | |
| `consent`, `consentAt` | boolean, timestamp | when consent was given |
| `status` | enum `pending`/`approved`/`rejected`/`pending_review` | default `pending`; set by the AI |
| `aiStatus` | enum `pending`/`completed`/`failed` | default `pending` |
| `aiDecision` | enum `approve`/`reject`/`review`, nullable | the AI's decision |
| `aiReason`, `aiModel`, `aiReviewedAt` | nullable | why, which model, when |
| `aiCategory` | enum `funny`/`nostalgic`/`wholesome`/`other`, nullable | public |
| `aiCaption` | varchar(120), nullable | public, max 12 words |
| `aiScore` | smallint, nullable | not used yet |
| `createdAt`, `updatedAt` | timestamps | |

Indexes: unique `slug`; `(status, created_at)` for future admin listing. Columns use snake_case in PostgreSQL.

### Folder structure

```
Kadak Chai Co/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma               # Entry model + enums
│   │   └── migrations/                 # SQL migrations (committed)
│   ├── src/
│   │   ├── config/env.js               # Zod-validated environment variables
│   │   ├── lib/prisma.js               # shared Prisma Client (pg driver adapter)
│   │   ├── routes/                     # index.js (/health), entryRoutes.js
│   │   ├── controllers/entryController.js
│   │   ├── services/                   # entryService.js, moderationService.js (Groq + mock)
│   │   ├── middlewares/                # validate, errorHandler, rateLimiter
│   │   ├── validators/entryValidator.js
│   │   ├── utils/                      # AppError, slug
│   │   ├── app.js                      # createApp() (no listen)
│   │   └── server.js                   # starts the HTTP server
│   ├── tests/                          # 80 tests (unit, mocked-DB API, real-DB integration)
│   ├── prisma.config.js
│   ├── vitest.config.js
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/                 # ui/, layout/, home/, submission/, admin/
│   │   ├── pages/                      # one file per route
│   │   ├── services/                   # apiClient, storyService (REAL API), adminService (MOCK)
│   │   ├── data/                       # featuredStories (examples), mockSubmissions
│   │   ├── utils/                      # constants, validation (Zod), format, delay
│   │   ├── hooks/  assets/             # (empty)
│   │   ├── App.jsx  main.jsx  index.css
│   ├── tests/                          # 39 tests
│   ├── index.html
│   ├── vite.config.js
│   └── .env.example
├── ai-logs/                            # exported AI conversations (S1-..., S2-..., ...)
├── README.md
├── DEVELOPMENT_LOG.md
├── AI_USAGE.md
└── AI_SESSIONS.json
```

---

## Local Setup

### Prerequisites
- Node.js 20 or newer (developed on 24.16.0)
- A **local** PostgreSQL server (developed against PostgreSQL 19.0 on Windows)

### 1. Database (one-time)
In your own terminal, so the password never ends up in chat or shell history files you share:
```sql
-- psql -h localhost -U postgres
CREATE ROLE kadak_app WITH LOGIN PASSWORD 'choose-a-strong-password' CREATEDB;  -- CREATEDB: Prisma migrate needs a temporary shadow DB
CREATE DATABASE kadak_chai OWNER kadak_app;
CREATE DATABASE kadak_chai_test OWNER kadak_app;   -- only for automated tests
```

### 2. Backend
```bash
cd backend
cp .env.example .env          # put the real password in .env (NOT in .env.example)
npm install                   # also runs `prisma generate`
npm run prisma:deploy         # apply migrations to kadak_chai
npm run dev                   # http://localhost:5000/api/health
npm test                      # migrates kadak_chai_test automatically, then runs all tests
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173 (proxies /api to :5000)
npm test
npm run build
```

### Scripts

| App      | Script                    | What it does |
|----------|---------------------------|--------------|
| backend  | `npm run dev`             | Start API with `node --watch` (auto-restart) |
| backend  | `npm start`               | Start API |
| backend  | `npm test`                | Run Vitest once (DB tests use `TEST_DATABASE_URL`) |
| backend  | `postinstall`             | Runs `prisma generate` automatically after `npm install` |
| backend  | `npm run prisma:generate` | Generate Prisma Client |
| backend  | `npm run prisma:migrate`  | Create/apply a migration in development |
| backend  | `npm run prisma:deploy`   | Apply existing migrations (no prompts) |
| backend  | `npm run prisma:studio`   | Open Prisma Studio |
| frontend | `npm run dev`             | Start Vite dev server |
| frontend | `npm run build`           | Production build to `dist/` |
| frontend | `npm run preview`         | Preview the production build |
| frontend | `npm test`                | Run Vitest once |

---

## Environment Variables

Real values go in `.env` files. These are git-ignored and must never be committed. `.env.example` files contain **placeholders only**.

### `backend/.env`
| Variable       | Required | Example | Purpose |
|----------------|----------|---------|---------|
| `NODE_ENV`     | no (default `development`) | `development` | Runtime mode |
| `PORT`         | no (default `5000`) | `5000` | API port |
| `CLIENT_URL`   | no (default `http://localhost:5173`) | `http://localhost:5173` | Allowed CORS origin |
| `DATABASE_URL` | **yes** | `postgresql://kadak_app:your_password@localhost:5432/kadak_chai?schema=public` | Local PostgreSQL connection (URL-encode special characters in the password) |
| `TEST_DATABASE_URL` | for DB tests | `postgresql://kadak_app:your_password@localhost:5432/kadak_chai_test?schema=public` | Separate test database. Its name must contain `test` and it must differ from `DATABASE_URL`. Empty means DB tests are skipped. |
| `SUBMISSION_RATE_LIMIT` | no (default `10`) | `10` | Max submissions per IP per 15 minutes |
| `MOCK_AI` | no (default `false`) | `true` | `true` = local mock moderator, no key needed |
| `GROQ_API_KEY` | **yes, unless `MOCK_AI=true`** | *(secret)* | Groq API key, server-side only. Never commit it. |
| `GROQ_MODEL` | no (default `openai/gpt-oss-20b`) | `openai/gpt-oss-20b` | Groq model ID |
| `GROQ_TIMEOUT_MS` | no (default `10000`) | `10000` | Timeout per Groq request (1000–60000 ms) |

### `frontend/.env`
| Variable            | Example | Purpose |
|---------------------|---------|---------|
| `VITE_API_BASE_URL` | `/api`  | API base URL. Everything prefixed `VITE_` is visible in the browser, so never put secrets here. |

---

## Testing

| App | Tests | What is covered |
|-----|-------|-----------------|
| backend | 80 (6 files) | Validation rules and normalisation; slug generation; API with mocked DB (201, 400, 409, 413, 429, 503, 500 without leaks, slug retry, invalid JSON); **AI moderation** with faked Groq responses (approved, rejected, 8 kinds of invalid answer, HTTP 400/401/429/500/503, network error, request and body timeouts, missing key, mock mode, no secrets in logs); **real PostgreSQL integration** (persistence with AI result, unique slug, duplicate-slug retry, approved-only public access, rejected never public, `pending_review` on Groq failure/timeout, pre-AI rows still compatible, column limits) |
| frontend | 39 (7 files) | Validation, mock admin service, form states, routing, dashboard filters, ChaiCup, and the real story service (request shape, error mapping) |

Tests never call the real Groq API: `vitest.config.js` forces `MOCK_AI=true` and blanks `GROQ_API_KEY`, and Groq tests use a fake `fetch`. DB integration tests run against `kadak_chai_test`, which is migrated automatically before tests and wiped between tests. They are skipped when `TEST_DATABASE_URL` is empty, and refuse to run if it points to the dev database.

---

## Decisions and Reasons

| Decision | Reason |
|----------|--------|
| Separate `frontend/` and `backend/` packages (no workspace tooling) | Easy for beginners to follow. Each app installs, runs and deploys on its own. |
| ES modules (`"type": "module"`) in both apps | One import style across frontend and backend. |
| Express 5 | Forwards rejected promises from async handlers to the error handler, so no wrapper library is needed. |
| `app.js` (`createApp`) / `server.js` split | Lets Supertest test the app without opening a port, and lets tests change options such as the rate limit. |
| Zod validation of env vars at startup | Fails fast with a clear message when config is wrong (values are never printed). |
| Prisma CLI pinned to `7.10.1` | npm's `latest` tag for `prisma` pointed to `8.0.0-rc.40`, which did not match `@prisma/client@7.10.1`. |
| Hand-written `prisma.config.js` instead of `prisma init` | `prisma init` produces a TypeScript config file and adds agent-skill folders that don't belong in this repo. |
| **`prisma-client-js` generator** (not Prisma 7's `prisma-client`) | Tested: `prisma-client` emits TypeScript source. Even with `generatedFileExtension = "js"` the files contain `export type …`, and Node fails with "Unexpected token 'export'". `prisma-client-js` produces plain JavaScript in `node_modules`, so no generated code lives in the repo. |
| `@prisma/adapter-pg` driver adapter | Required by Prisma 7 to connect to PostgreSQL. |
| Local PostgreSQL only, dedicated `kadak_app` role | Matches the project rules (no cloud DB). The app does not use a superuser. |
| Separate `kadak_chai_test` database with a safety guard | Tests can wipe tables freely without touching development data. |
| Lowercase enum values (`pending`, `approved`, …) | Same strings as the frontend constants, so no mapping is needed. |
| Slug = first name + city + 6 random characters; retry up to 3× on a unique conflict | Readable URLs that don't expose full names or contacts; collisions are handled instead of failing the submission. |
| Pending/rejected/missing entries all return the same 404 | Doesn't reveal whether a story exists before it is approved. |
| Unknown request fields are stripped by Zod | Prevents mass assignment (e.g. a client sending `status: "approved"`). |
| One JSON error format with `code`, `message`, `details` | The frontend can show precise field messages; internals never leak. |
| Frontend `storyService` keeps the old `{ id, status }` contract | The completed form and success screen did not have to change. |
| `apiClient` treats a 5xx without our JSON body as "server not responding" | With the backend stopped, the Vite proxy returns an empty 500; users get a clear message instead of a generic one. |
| Tailwind v4 via `@tailwindcss/vite`, self-hosted fonts, inline SVG icons and cup | Fewer config files and dependencies; no third-party requests at runtime. |
| AI moderation saves the story **before** calling the AI | A Groq outage or crash can never lose a submission. |
| The moderator never throws; failures become `pending_review` | One clear state for "a person must check this", instead of errors shown to the user. |
| Only the story text goes to Groq, as a JSON string | Data minimisation (no names or contacts sent to a third party) and a clear boundary against prompt injection. |
| Strict JSON-schema output **and** Zod validation | The schema makes valid answers very likely; Zod makes sure nothing invalid is ever saved. |
| Built-in `fetch` + `AbortSignal.timeout` instead of the Groq SDK | No new dependency; the timeout also covers reading the response. |
| Default model `openai/gpt-oss-20b` | A Groq production model with strict JSON-schema support, low cost and fast (~0.4–0.7 s per story in the live check). |
| `MOCK_AI` must be set explicitly; no key + `MOCK_AI=false` stops the server | A missing key is noticed at startup instead of silently sending every story to `pending_review`. |
| Existing `aiDecision` values (`approve`/`reject`) kept; AI's `approved`/`rejected` mapped onto them | Compatible with the existing data and frontend constants. |
| Mock admin login (demo mode) | No admin API exists yet. **This is not security** and must be replaced. |

---

## Unfinished Work / Known Issues

- **No admin API yet:** the dashboard, detail page and approve/reject still use mock data. There is no endpoint to list entries or to review `pending_review` entries; a manual decision currently requires a direct database update.
- **No automatic retry** of AI moderation for `pending_review` entries (or for `pending` entries saved before this phase).
- **The success screen text is unchanged** ("Our team will review it soon"), even when the AI approved or rejected the story instantly. The frontend design was not to be changed; the API already returns the real status and a matching `message`.
- **AI decisions are final** for now (approved stories go public immediately); there is no human check of approved stories.
- **The Groq call is synchronous**, so a submission can take up to `GROQ_TIMEOUT_MS` (default 10 s) when Groq is slow.
- The mock moderator's rules are simple keyword checks, meant only for development and tests.
- **No real authentication:** the admin login is a UI mock. Real auth must be added before admin endpoints exist.
- **No public story-wall page** that uses `GET /api/entries/:slug` yet (the endpoint exists and is tested).
- **Validation rules are duplicated** in `frontend/src/utils/validation.js` and `backend/src/validators/entryValidator.js`; they must be kept in sync by hand.
- **The rate limiter uses in-memory storage:** limits reset on restart and aren't shared across multiple server instances.
- **Local database security:** the developer's PostgreSQL role password is very short, and the Scoop data folder (not the one currently running) uses `trust` local auth. Fine for local development only.
- **`npm audit` reports 3 high-severity advisories in the backend**, all from `effect` via the **dev-only** Prisma CLI (`prisma` → `@prisma/config` → `effect`). The only automatic fix downgrades Prisma to 6.12.0 (breaking), so it was not applied. The new runtime packages added no advisories. The frontend audit is clean.
- No linting/formatting (ESLint/Prettier) configured yet.
- Production JS bundle is ~403 kB (124 kB gzip); no route-level code splitting yet.
- Favicon is SVG only (no `.ico`/PNG or `apple-touch-icon`).
- `ai-logs/S4-claude-code.md` and `ai-logs/S5-claude-code.md` must be exported by the developer (see `ai-logs/README.md`).

---

## Actual Development Hours

| Date | Phase | Time (IST) | Hours | Source |
|------|-------|-----------|-------|--------|
| 2026-12-05 | Phase 0: initialization | 14:03 – ~14:10 (AI session S1) | ~0.12 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: frontend UI | 14:21 – ~14:42 (AI session S2) | ~0.35 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: favicon + hero cup redesign | 14:57 – ~15:08 (AI session S3) | ~0.18 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 3: backend (entries API, PostgreSQL) | 16:03 – ~16:28 (AI session S4, including the developer's database setup pause) | ~0.42 | Timestamps from the Claude Code session, migration name and git commits |
| 2026-12-05 | AI moderation (Groq) | 18:29 – ~18:41 (AI session S5) | ~0.20 | Timestamps from the Claude Code session, migration name and git commits |

**Total so far:** ~1.27 h (AI-assisted sessions only). *The developer should add time spent outside the AI sessions, e.g. reviewing and testing. Only measured time is recorded here.*
