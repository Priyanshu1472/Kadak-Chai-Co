# Development Log

Chronological record of the work on Kadak Chai Co. – #MyChaiBreak. Each entry lists tasks, files changed, commands, errors, fixes and test results. Only real events are recorded.

---

## 2026-12-05: Session S1: Project initialization (Phase 0)

**Tool:** Claude Code (CLI), model Claude Opus 5.5 (`claude-opus-5-5`)
**Time:** ~14:03 – ~14:10 IST
**Goal:** Set up the repository structure, configuration and documentation. No features.

### 1. Inspected the working directory
```bash
ls -la; git log --oneline; git status; git remote -v
node -v; npm -v; git --version; psql --version
```
- Repo already initialized (commit `3acec2f` "Initial commit", contains only `.gitattributes`), with remote `origin` set to GitHub. **No `git init` needed. Nothing pushed.**
- Tools found: Node v24.16.0, npm 11.13.0, git 2.55.0.windows.3, PostgreSQL (psql) 18.7.

### 2. Root `.gitignore`. Commit `5a88e1c`
- Files: `.gitignore`. Ignores `node_modules/`, `.env` / `.env.*` (keeps `.env.example`), build output, logs, editor/OS files and `.claude/settings.local.json`.

### 3. Backend scaffold. Commit `ac8b101`
Commands:
```bash
cd backend
npm install express cors helmet dotenv zod @prisma/client
npm install -D vitest supertest prisma
```
**Error / problem 1: Prisma version mismatch.** `npm ls` showed `prisma@8.0.0-rc.40` next to `@prisma/client@7.10.1`.
- Cause: `npm view prisma dist-tags` showed `latest: '8.0.0-rc.40'` for the CLI, while `@prisma/client`'s `latest` is `7.10.1`.
- Fix: `npm install -D prisma@7.10.1`. `npx prisma --version` now reports both at 7.10.1.

**Error / problem 2: `npm audit` vulnerabilities.**
- The first install reported a high-severity `tar` advisory. It came from the 8.0 RC and disappeared after pinning Prisma 7.10.1.
- Remaining: 3 high-severity advisories in `effect` (path `prisma` → `@prisma/config` → `effect`, dev dependency only). `npm audit fix` couldn't fix them without `--force`, which would downgrade to `prisma@6.12.0` (breaking change). **Not applied. Recorded as a known issue.**

**Problem 3: `prisma init` output not suitable.** I ran it in a temporary scratch folder, *not in the repo*: `prisma init --datasource-provider postgresql`.
- It generated `prisma7.config.ts` (TypeScript, against project rules) and agent-skill folders (`.agents/`, `.claude/skills/`, `.windsurf/skills/`, `skills-lock.json`).
- Fix: wrote `backend/prisma.config.js` by hand, copying the generated config's contents, plus a minimal `prisma/schema.prisma`.

Files created:
- `backend/package.json`, `backend/package-lock.json`
- `backend/.env.example`, `backend/.gitignore` (ignores `src/generated/`)
- `backend/prisma.config.js`, `backend/prisma/schema.prisma`
- `backend/src/app.js`, `backend/src/server.js`, `backend/src/config/env.js`, `backend/src/routes/index.js`
- `backend/src/{controllers,services,middlewares,validators,utils}/.gitkeep`
- `backend/tests/health.test.js`, `backend/vitest.config.js`

Verification:
| Check | Command | Result |
|-------|---------|--------|
| Unit tests | `npm test` | **1 file, 2 tests passed** |
| Prisma config + schema | `npx prisma validate` | "Loaded Prisma config from prisma.config.js … The schema … is valid" |
| Server boot | `PORT=5055 node src/server.js` + `curl /api/health` | `{"status":"ok","service":"kadak-chai-backend"}` |

### 4. Frontend scaffold. Commit `c76cae6`
Commands:
```bash
cd frontend
npm install react react-dom
npm install -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom
```
- Installed: React 19.3.1, Vite 8.4.1, @vitejs/plugin-react 6.3.1, Tailwind 4.3.5, Vitest 5.1.2, jsdom 31.0.1, Testing Library React 16.3.3, jest-dom 8.0.0. `npm audit`: **0 vulnerabilities**.

Files created:
- `frontend/package.json`, `frontend/package-lock.json`, `frontend/.env.example`
- `frontend/index.html`, `frontend/vite.config.js`
- `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/index.css`
- `frontend/src/{components,pages,services,hooks,utils,assets}/.gitkeep`, `frontend/public/.gitkeep`
- `frontend/tests/setup.js`, `frontend/tests/App.test.jsx`

Verification:
| Check | Command | Result |
|-------|---------|--------|
| Unit tests | `npm test` | **1 file, 1 test passed** |
| Production build | `npm run build` | Built in 149 ms (index.html 0.41 kB, CSS 5.62 kB, JS 219.40 kB) |
| Tailwind output | `grep` built CSS for `bg-amber-50`, `min-h-screen`, `text-3xl` | All present |
| Dev server + proxy | `npx vite` + backend running, `curl :5173/` and `curl :5173/api/health` | Page title served; proxied health returned `{"status":"ok",...}` |

`frontend/dist/` was deleted after the check (it is git-ignored anyway).

### 5. Documentation
- Files: `README.md`, `DEVELOPMENT_LOG.md`, `AI_USAGE.md`, `AI_SESSIONS.json`, `ai-logs/README.md`.

### Notes
- Git printed `LF will be replaced by CRLF` warnings on commit. These are expected because of `.gitattributes` (`* text=auto`) on Windows. Not an error.
- No `.env` files were created or committed.

### Pending after S1
- Export this conversation to `ai-logs/S1-claude-code.md` (developer action).
- Confirm `AI_SESSIONS.json` matches the exact structure in the assignment brief.
- Create the local PostgreSQL database and `backend/.env`.
