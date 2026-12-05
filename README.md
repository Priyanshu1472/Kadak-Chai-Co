# Kadak Chai Co. – #MyChaiBreak AI Campaign Platform

A full-stack web platform for the Kadak Chai Co. **#MyChaiBreak** campaign. Submitted chai stories are moderated by AI through the Groq API.

> **Status:** Admin phase. Story submissions are saved to a **local PostgreSQL** database and **moderated automatically by AI (Groq)**. Approved stories are public by slug; rejected and `pending_review` ones never are. Admins sign in with credentials from `backend/.env` (server-side sessions, HTTP-only cookies) and use a dashboard with **real data** to review stories the AI could not decide.

---

## Features

### Frontend

| Route | Page | What it does |
|-------|------|--------------|
| `/` | Home | Navbar, campaign hero with an animated SVG cup of chai (rising steam, hover lift, reduced-motion aware), about section, "How it works", **editorial story wall with real approved stories** (category-themed cards with AI caption, category, display name, city; a featured tile; 6 per page with "Load more"; loading, empty and error/retry states; every card has **View story** and **Share**: the native share sheet where supported, otherwise copies the story link and shows "Link copied!"), CTA, footer |
| `/submit` | Story submission | Full name, city, email-or-phone, story (max 300 chars), consent. Live character counter, Zod validation, focus on first error, loading / success / error states. **Sends the story to `POST /api/entries`**. The success screen follows the **status returned by the API**: approved (link to the public story), rejected (polite explanation), pending review (received, awaiting manual review). A missing or unexpected status is shown as "received" — the UI never assumes approval. |
| `/stories/:slug` | Public story | One **approved** story: caption, category, story, display name, city, date. Anything else (pending, pending_review, rejected, unknown, invalid link) shows "Story not found". |
| `/admin/login` | Admin login | Username + password, checked by the server. On success the server sets an HTTP-only session cookie. Wrong credentials show "Invalid username or password." |
| `/admin` | Admin dashboard | Sidebar layout (drawer on mobile), stat cards (total, pending review, approved, rejected), status tabs (all / pending review / approved / rejected), debounced search, pagination, table (cards on mobile). **Real data** from `/api/admin`. Filters are kept in the URL. |
| `/admin/submissions/:id` | Submission detail | `:id` is the story's reference (slug). Story, participant details (incl. contact and consent time), AI moderation panel (decision, reason, category, caption, model), and approve/reject buttons for stories **awaiting review** (`pending_review`, or `pending` from before AI moderation). |
| `*` | 404 | "This cup is empty" page |

The site has a custom SVG favicon (`frontend/public/favicon.svg`).

### Backend API

Base URL in development: `http://localhost:5000/api` (the frontend reaches it through the Vite proxy at `/api`).

| Method & path | Purpose | Success | Errors |
|---------------|---------|---------|--------|
| `GET /api/health` | API is running | `200 { status: "ok" }` | – |
| `POST /api/entries` | Submit a story; AI moderation runs automatically | `201 { entry: { slug, status, createdAt }, message }`, where `status` is `approved`, `rejected` or `pending_review` (`pending` only if saving the AI result failed) | `400` validation / invalid JSON, `409` conflict, `413` body too large, `429` rate limit, `503` database unavailable, `500` unexpected |
| `GET /api/entries?page=&pageSize=` | Public story wall: **approved stories only**, newest first | `200 { entries: [{ slug, displayName, city, story, category, caption, createdAt }], total, page, pageSize, hasMore }`; `page` ≥ 1, `pageSize` 1–24 (default 6); unknown query parameters are ignored | `400` invalid paging values |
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

### Admin API (`/api/admin`, all responses `Cache-Control: no-store`)

| Method & path | Auth | Purpose | Responses |
|---------------|------|---------|-----------|
| `POST /api/admin/login` | – | `{ username, password }` → sets the session cookie | `200 { admin }`, `400`, `401 INVALID_CREDENTIALS` (same for wrong user or password), `403` foreign Origin, `415` non-JSON, `429` too many failed attempts, `503 ADMIN_NOT_CONFIGURED` |
| `POST /api/admin/logout` | – | Deletes the server-side session, clears the cookie | `204` |
| `GET /api/admin/session` | ✔ | Who is signed in | `200 { admin: { username, expiresAt } }`, `401` |
| `GET /api/admin/stats` | ✔ | Counts per status | `200 { stats: { total, approved, rejected, pending_review, pending } }` |
| `GET /api/admin/submissions?status=&q=&page=&pageSize=` | ✔ | Newest first; `status` = `all`/`approved`/`rejected`/`pending_review`/`pending`; `q` searches name, city, story, reference; `pageSize` ≤ 100 | `200 { submissions, total, page, pageSize }` (no contact details in the list) |
| `GET /api/admin/submissions/:slug` | ✔ | Full details incl. contact, consent and AI fields | `200 { submission }`, `404` |
| `PATCH /api/admin/submissions/:slug/status` | ✔ | `{ status: "approved" \| "rejected" }` for a story **awaiting review** | `200 { submission }` (records `reviewedBy`, `reviewedAt`), `400`, `404`, `409 ALREADY_DECIDED` |

**How admin authentication works**
- **Credentials** come only from `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `backend/.env` and are compared in constant time. They're checked at startup: all three settings or none, password ≥ 12 characters, `SESSION_SECRET` ≥ 32 characters, no placeholder values, and they're required in production. With none set, admin login answers 503.
- **Sessions are server-side** (table `admin_sessions`). Login creates a random 256-bit token.
  - The browser gets it in a cookie `kc_admin_session` with `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api/admin` and an expiry of `SESSION_TTL_HOURS` (default 8).
  - The database stores only `HMAC-SHA256(SESSION_SECRET, token)`, so a copied table can't be used to log in, and changing the secret logs everyone out.
  - Every login creates a new token (no session fixation). Logout deletes the session row, and expired rows are cleaned up at the next login.
- **CSRF:**
  - `SameSite=Strict` cookies.
  - State-changing admin requests with an `Origin` other than `CLIENT_URL` get 403.
  - Request bodies must be JSON (415 otherwise).
- **Brute force:** at most 10 **failed** logins per IP per 15 minutes.
- **The frontend** never sees the token: nothing is stored in `localStorage` or `sessionStorage`. `ProtectedRoute` asks `GET /api/admin/session`, and any 401 sends the admin back to the login page.
- **Manual decisions** use a single `UPDATE … WHERE status IN ('pending_review','pending')`, so two admins can't both decide the same story, and AI-decided stories can't be changed.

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
| `reviewedBy`, `reviewedAt` | varchar(60), timestamp, nullable | manual admin decision |
| `createdAt`, `updatedAt` | timestamps | |

Indexes: unique `slug`; `(status, created_at)` for the admin list. Columns use snake_case in PostgreSQL.

Table `admin_sessions`: `id`, `token_hash` (unique, HMAC of the cookie token), `username`, `created_at`, `expires_at` (indexed).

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
│   │   ├── services/                   # entryService, moderationService (Groq + mock), adminAuthService, adminEntryService
│   │   ├── middlewares/                # validate, errorHandler, rateLimiter, adminAuth
│   │   ├── validators/                 # entryValidator.js, adminValidator.js
│   │   ├── utils/                      # AppError, slug, cookies
│   │   ├── app.js                      # createApp() (no listen)
│   │   └── server.js                   # starts the HTTP server
│   ├── tests/                          # 117 tests (unit, mocked-DB API, real-DB integration, .env.example check)
│   ├── prisma.config.js
│   ├── vitest.config.js
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/                 # ui/, layout/, home/, submission/, admin/
│   │   ├── pages/                      # one file per route
│   │   ├── services/                   # apiClient, storyService, adminService (all real API)
│   │   ├── utils/                      # constants, validation (Zod, uses shared/), format, share, storyTheme
│   │   ├── hooks/                      # useDebouncedValue
│   │   ├── App.jsx  main.jsx  index.css
│   ├── tests/                          # 100 tests (+ fakeAdminApi.js, fakeStoriesApi.js helpers)
│   ├── index.html
│   ├── vite.config.js
│   └── .env.example
├── shared/
│   ├── package.json                    # { "type": "module" }, no dependencies
│   └── validation/entrySchema.js       # story rules used by BOTH apps (limits, messages, normalisation, slug pattern)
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

### 3. Admin login (optional, required in production)
Add to `backend/.env` (choose your own values; never commit them):
```
ADMIN_USERNAME=<your admin name>
ADMIN_PASSWORD=<at least 12 characters>
SESSION_SECRET=<output of: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))">
```
Restart the backend, then sign in at http://localhost:5173/admin/login.

### 4. Frontend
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
| `TRUST_PROXY` | no (default `0`) | `1` | Number of reverse proxies in front of the API. Keep `0` locally; set it (usually `1`) in production behind a proxy, otherwise all visitors share the proxy's IP and therefore one rate limit. |
| `MOCK_AI` | no (default `false`) | `true` | `true` = local mock moderator, no key needed |
| `GROQ_API_KEY` | **yes, unless `MOCK_AI=true`** | *(secret)* | Groq API key, server-side only. Never commit it. |
| `GROQ_MODEL` | no (default `openai/gpt-oss-20b`) | `openai/gpt-oss-20b` | Groq model ID |
| `GROQ_TIMEOUT_MS` | no (default `10000`) | `10000` | Timeout per Groq request (1000–60000 ms) |
| `ADMIN_USERNAME` | for admin login (required in production) | *(choose)* | 3–60 characters |
| `ADMIN_PASSWORD` | for admin login | *(secret)* | ≥ 12 characters, not equal to the username. Never commit it. |
| `SESSION_SECRET` | for admin login | *(secret)* | ≥ 32 random characters; used to HMAC session tokens |
| `SESSION_TTL_HOURS` | no (default `8`) | `8` | Session lifetime (1–72 h) |
| `COOKIE_SECURE` | no (default `true`) | `true` | `Secure` cookie flag. Browsers accept Secure cookies on `http://localhost`; set `false` only for plain-HTTP testing on another host. |

### `frontend/.env`
| Variable            | Example | Purpose |
|---------------------|---------|---------|
| `VITE_API_BASE_URL` | `/api`  | API base URL. Everything prefixed `VITE_` is visible in the browser, so never put secrets here. |
| `API_PROXY_TARGET` *(shell variable for `npm run dev`, not `.env`)* | `http://localhost:5057` | Optional: points the dev proxy at another backend (default `http://localhost:5000`). |

---

## Testing

| App | Tests | What is covered |
|-----|-------|-----------------|
| backend | 117 (11 files) | **`.env.example` starts as-is** (admin disabled) and placeholders are still refused; `TRUST_PROXY` (off by default; with it, visitors behind one proxy get separate rate limits); validation and normalisation; **shared validation** (same schema, limits, messages and slug pattern as the frontend); **public story wall** (only `status: approved` and public columns are queried, paging, invalid paging values, extra query parameters cannot widen the filter; real DB: rejected/pending/pending_review never listed, no contact or consent data); slug generation; API with mocked DB (201, 400, 409, 413, 429, 503, 500 without leaks, slug retry, invalid JSON); **AI moderation** with faked Groq responses (approved, rejected, invalid answers, HTTP errors, network error, timeouts, mock mode, no secrets in logs); **admin auth** (cookie flags, hashed token storage, same 401 for wrong user/password, login rate limit, CSRF Origin/JSON checks, 503 when unconfigured, 401 on every protected route without or with an expired/tampered session); **real PostgreSQL integration** (persistence, unique slug, approved-only public access, `pending_review` on Groq failure, session lifecycle, stats, filters, search, pagination, admin details, approve/reject only awaiting-review stories, public visibility after decisions) |
| frontend | 100 (10 files) | Validation (incl. **same results as the shared backend schema**), form states, **success screen for every status** (approved/rejected/pending_review/pending/missing/unexpected — never claims approval), **story wall** (loading, stories with caption/category/name/city, View story links and navigation, featured tile, load more, empty, error + retry, load-more failure, malformed items; **Share**: native share with the absolute story URL and no private data, copy fallback with "Link copied!", cancelled share, refused share, copy failure), **public story page** (found, no caption, not found, invalid link, error + retry), routing, ChaiCup, story service, and the **admin UI against a fake `/api/admin`**: login (incl. wrong credentials), logout, redirects when signed out or expired, no browser storage, stats, status filters, debounced search, pagination, detail view with AI fields, approve/reject |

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
| Admin credentials from env, no user table | The brief asks for one admin account from `backend/.env`. No sign-up or password storage is needed. |
| Server-side sessions in PostgreSQL instead of JWTs or `express-session` | Logout and expiry really end a session, the session survives backend restarts, and no new dependency is needed. Storing only an HMAC of the token protects against a leaked table. |
| Cookie limited to `Path=/api/admin`, `SameSite=Strict` | The cookie is never sent with public or cross-site requests. |
| Manual decisions only for stories awaiting review | Follows the brief. AI-decided stories can't be changed by mistake, and the atomic update prevents double decisions. Legacy `pending` rows are included because nothing else would ever decide them. |
| Admin list and filters are server-side with pagination | Works with many submissions; contact details are only loaded on the detail page. |
| Story validation lives in `shared/validation/entrySchema.js`, a factory that receives Zod | Both apps use the same rules and messages without a new package or workspace setup. The shared folder needs no `node_modules` because each app passes in its own Zod (both 4.6.7). The frontend passes only the Zod builders it needs, so Vite can still tree-shake Zod. The backend still validates every request. |
| Public story wall: `GET /api/entries` with small pages and `hasMore` | One query shape (`PUBLIC_SELECT`/`PUBLIC_WHERE`) for the list and the single story, so private columns are never read for public responses. |
| Story detail page at `/stories/:slug` | There was no public story page yet; the wall and the "approved" success screen needed one to link to. It reuses existing UI components and styles. |
| Admin routes use the slug as `:id` | It's the reference participants see and is already unique, so no internal UUIDs are exposed. |

---

## Production Notes (not deployed)

The project has not been deployed. Before deploying:
- Set `NODE_ENV=production`. The backend then refuses to start without the three admin settings.
- Use new, randomly generated `ADMIN_PASSWORD` and `SESSION_SECRET` values on the server (see "3. Admin login"). Keep `COOKIE_SECURE=true` and serve over HTTPS.
- **Serve the frontend and `/api` from the same origin** (e.g. a reverse proxy that forwards `/api` to the backend). The admin session cookie is `SameSite=Strict` with `Path=/api/admin`, and the frontend sends it with `credentials: 'same-origin'`. With the API on a different origin, admin login would not work.
- Set `CLIENT_URL` to the public site origin (CORS and the admin Origin check use it), and `TRUST_PROXY` to the number of proxies.
- Run `npm run prisma:deploy` against the production database, and use a strong database password.
- `frontend/dist` (from `npm run build`) is a static site. The host must send all non-file routes (e.g. `/stories/…`, `/admin`) to `index.html`.

---

## Unfinished Work / Known Issues

- Admin login needs `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `SESSION_SECRET` in `backend/.env` (the developer has set them; they are not in Git). `backend/.env.example` leaves them empty, so a fresh copy starts with admin login disabled.
- **Single admin account**, no roles, no password change in the UI, and no audit log beyond `reviewedBy`/`reviewedAt`.
- **Admins can't override AI decisions** (only stories awaiting review can be changed). A wrongly approved story must currently be changed in the database.
- The admin password is stored in plain text in `.env` (only on the server). The login rate limit, like the submission limit, is in memory.
- **No automatic retry** of AI moderation for `pending_review` entries (or for `pending` entries saved before this phase).
- **AI approvals go public immediately;** admins only see them afterwards in the dashboard.
- **The Groq call is synchronous**, so a submission can take up to `GROQ_TIMEOUT_MS` (default 10 s) when Groq is slow.
- The mock moderator's rules are simple keyword checks, meant only for development and tests.
- The story wall uses "Load more" (no page numbers or infinite scroll) and has no category filter or search.
- Public story pages are rendered in the browser (no server-side rendering), so link previews on social media show only the site title.
- Only the **story** rules are shared. The admin login schema is still defined separately in each app (it is small and only checks for empty/long values).
- **The rate limiter uses in-memory storage:** limits reset on restart and aren't shared across multiple server instances.
- **Local database security:** the developer's PostgreSQL role password is very short, and the Scoop data folder (not the one currently running) uses `trust` local auth. Fine for local development only.
- **`npm audit` reports 3 high-severity advisories in the backend**, all from `effect` via the **dev-only** Prisma CLI (`prisma` → `@prisma/config` → `effect`). The only automatic fix downgrades Prisma to 6.12.0 (breaking), so it was not applied. The new runtime packages added no advisories. The frontend audit is clean.
- No linting/formatting (ESLint/Prettier) configured yet.
- In the admin dashboard, clicking two status tabs within a few milliseconds (much faster than a person clicks) can keep the first one, because both URL updates start from the same state. Normal clicking works.
- Production JS bundle is ~409 kB (125 kB gzip); no route-level code splitting yet.
- Favicon is SVG only (no `.ico`/PNG or `apple-touch-icon`).
- `ai-logs/S8-claude-code.md` must be exported by the developer (see `ai-logs/README.md`).

---

## Actual Development Hours

| Date | Phase | Time (IST) | Hours | Source |
|------|-------|-----------|-------|--------|
| 2026-12-05 | Phase 0: initialization | 14:03 – ~14:10 (AI session S1) | ~0.12 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: frontend UI | 14:21 – ~14:42 (AI session S2) | ~0.35 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 1: favicon + hero cup redesign | 14:57 – ~15:08 (AI session S3) | ~0.18 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Phase 3: backend (entries API, PostgreSQL) | 16:03 – ~16:28 (AI session S4, including the developer's database setup pause) | ~0.42 | Timestamps from the Claude Code session, migration name and git commits |
| 2026-12-05 | AI moderation (Groq) | 18:29 – ~18:41 (AI session S5) | ~0.20 | Timestamps from the Claude Code session, migration name and git commits |
| 2026-12-05 | Admin authentication + dashboard | 18:55 – ~19:09 (AI session S6) | ~0.23 | Timestamps from the Claude Code session, migration name and git commits |
| 2026-12-05 | Status-aware success screen, live story wall, shared validation | 19:30 – ~19:45 (AI session S7) | ~0.25 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Final quality and submission-readiness audit | 23:18 – ~23:30 (AI session S8) | ~0.2 | Timestamps from the Claude Code session and git commits |
| 2026-12-05 | Editorial story wall with View story and Share | 23:47 – ~23:56 (AI session S9) | ~0.15 | Timestamps from the Claude Code session and git commits |

**Total so far:** ~1.95 h (AI-assisted sessions only). *The developer should add time spent outside the AI sessions, e.g. reviewing and testing. Only measured time is recorded here.*
