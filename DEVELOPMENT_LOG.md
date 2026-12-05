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

---

## 2026-12-05: Session S2: Frontend UI (Phase 1)

**Tool:** Claude Code (CLI), model Claude Opus 5.5 (`claude-opus-5-5`). Browser checks via the Claude in Chrome extension.
**Time:** 14:21 – ~14:42 IST
**Goal:** Complete frontend interface (home, story form, admin login, dashboard, detail view) with mock data. No backend work.

### 1. Dependencies
```bash
cd frontend
npm install react-router-dom zod @fontsource-variable/fraunces @fontsource-variable/inter
npm install -D @testing-library/user-event
```
Installed: react-router-dom 7.18.7, zod 4.6.7, @fontsource-variable/fraunces 5.3.0, @fontsource-variable/inter 5.3.0. `npm audit`: 0 vulnerabilities.

### 2. Foundation. Commit `aa6bee9`
- `src/index.css`: Tailwind v4 `@theme` tokens (`cream-*`, `chai-*`, `brew-*`), font families, `fade-up` / `steam` keyframes, `prefers-reduced-motion` handling.
- `src/main.jsx`: `BrowserRouter` and self-hosted fonts.
- `src/utils/`: `constants.js`, `validation.js` (Zod story + login schemas, `validate()` helper), `format.js`, `delay.js`.
- `src/data/`: `featuredStories.js` (illustrative examples), `mockSubmissions.js` (12 entries, AI fields `null`).
- `src/services/`: `storyService.js`, `adminService.js` (mock, in-memory, sessionStorage-based mock session).

### 3. UI kit and layout. Commit `16f2902`
- `components/ui/`: Button, FormField (Field/Input/TextArea/Checkbox with `aria-invalid` + `aria-describedby`), Alert, StatusBadge, Spinner, Logo, SectionHeading, Icons.
- `components/layout/`: Navbar (sticky, mobile menu), Footer, PublicLayout (scroll-to-hash / scroll-to-top), navLinks.

### 4. Home page and story form. Commit `40a7a1e`
- `components/home/`: Hero (CSS-only illustrated cup), CampaignIntro, HowItWorks, FeaturedStories, StoryCard, CtaBanner.
- `components/submission/`: StoryForm, CharacterCounter, SubmissionSuccess.
- `pages/`: HomePage, SubmitStoryPage, NotFoundPage.

### 5. Admin UI. Commit `232e7eb`
- `components/admin/`: ProtectedRoute, AdminLayout (sidebar + mobile drawer), StatCard, SubmissionFilters, SubmissionsTable, AiDecisionPanel, StatusActions.
- `pages/`: AdminLoginPage, AdminDashboardPage, SubmissionDetailPage. `App.jsx` holds all routes.

### 6. Tests. Commit `2d07e34`
- Removed `tests/App.test.jsx` (the old placeholder test; `App` now needs a router).
- Added `validation.test.js`, `adminService.test.js`, `StoryForm.test.jsx`, `routing.test.jsx`, `AdminDashboard.test.jsx`. `tests/setup.js` mocks `delay()` and stubs `scrollTo`/`scrollIntoView` for jsdom.

**Error 1: failing test "shows an error and keeps the answers when submission fails".**
- Output: `Error: Network error.` pointing at the `mockRejectedValue(...)` line. 29/30 passed.
- First (wrong) theory: an eagerly created rejected promise is reported as unhandled. I switched to `mockImplementation(async () => { throw ... })`, and it **still failed**.
- Debugging: a standalone debug test showed the component did render the error alert. Then I added step logs to the real test: every assertion passed, and the error came *after* the test body.
- **Root cause:** `beforeEach(() => vi.mocked(submitStory).mockReset())` returns the mock function (arrow without braces). Vitest runs a function returned from `beforeEach` as a teardown hook, so it called `submitStory()` after the test and the mock threw.
- Fix: `beforeEach(() => { ...; })` in all 3 test files. Restored the original `mockRejectedValue`. Result: **30/30 passed**.

### 7. Browser verification (Claude in Chrome, Vite dev server)
- The Chrome window could not be resized below its screen-locked width at first, so I loaded routes in same-origin iframes at fixed widths and compared `scrollWidth` with `clientWidth`.
- Matrix: 7 routes (`/`, `/submit`, `/admin/login`, `/does-not-exist`, `/admin`, `/admin/submissions/SUB-1012`, `/admin/submissions/SUB-1006`) × widths 320, 375, 640, 768, 900, 1024, 1440.

**Error 2: horizontal overflow at 768px on `/` and `/submit` (+29px).**
- My first detector blamed a decorative blur circle, but that element is clipped by `overflow-hidden`. A second bug in the detector: I read `scrollWidth` after removing the iframe (reported 0).
- A scrolled screenshot showed the whole page shifted. Measuring the text range showed the footer `#MyChaiBreak` (`text-4xl`) was 262px wide in a 208px footer column.
- Fix: `text-2xl lg:text-4xl` in `Footer.jsx`.

**Error 3: overflow at 1024px on the submission detail page (+15px).**
- First I suspected scrollbar toggling. Measuring at heights 600/900/1400 ruled that out, because the overflow was constant.
- Cause: the Approve/Reject button row needed 240px inside a 160px column (`lg:grid-cols-3` next to the 256px sidebar).
- Fix: 3-column grid only from `xl`, plus `min-w-0` on grid children.

Other visual fixes: hero steam moved from `top-[14%]` to `top-[30%]` so it rises from the cup. The status-tab scrollbar is hidden on mobile. The login "Demo mode" alert got top spacing.

After the fixes: **all 49 route/width combinations had no horizontal overflow.**
Screens checked visually: home (desktop sections, mobile, mobile menu open), submit (desktop, mobile with validation errors), admin login, dashboard (desktop table, mobile cards, mobile drawer), detail page.
End-to-end in the real tab: navbar "How it works" from `/submit` → routed to `/#how-it-works` and scrolled to the section. Hero CTA → `/submit` at the top. Filled form → counter `67/300` → button "Submitting your story…" (disabled) → "Thank you, Test!" with reference ID.
Console: no errors or warnings (only React DevTools info).
Note: Chrome autofilled saved values into the login fields. These were not read or submitted.

### 8. Final results
| Check | Result |
|-------|--------|
| `npm test` | **5 files, 30 tests passed** |
| `npm run build` | Built in 378 ms. CSS 56.28 kB (9.79 kB gzip), JS 396.04 kB (121.56 kB gzip), plus font files |
| `npm audit` (frontend) | 0 vulnerabilities |
| Responsive overflow matrix | 49/49 ok |

### 9. Documentation
- Updated README, DEVELOPMENT_LOG, AI_USAGE, AI_SESSIONS (added the S1 docs commit `fd3b011` that was missing).
- Restored `frontend/src/hooks/.gitkeep` (deleted by mistake during this session; the folder is listed in the README).

### Pending after S2
- Export S1 and S2 conversations to `ai-logs/`.
- Backend API, database models, real admin auth, Groq moderation.

---

## 2026-12-05: Session S3: Favicon and hero chai-cup redesign

**Tool:** Claude Code (CLI), model Claude Opus 5.5 (`claude-opus-5-5`), plus the Claude in Chrome extension for browser checks.
**Time:** 14:57 – ~15:08 IST
**Goal:** Add a branded favicon. Redesign the hero cup as a realistic animated cup of chai without breaking existing features.

### 1. AI logs. Commit `bd9b6a4`
- The developer ran `/export`. Only `ai-logs/S1-claude-code.md` was written, and it contains **both S1 and S2** (one continuous conversation). The `/export ai-logs/S2-claude-code.md` command reported success but no file existed anywhere on disk.
- Split the file at line 529 (first line of the S2 prompt) into `S1-claude-code.md` (528 lines) and `S2-claude-code.md` (2,870 lines). Verified with `cat S1 S2 | cmp - original` (byte-identical, no content changed).
- Privacy scan: no personal email, keys or passwords. Only fictional `@example.com` mock addresses.

### 2. Favicon. Commit `6439b5c`
- Added `frontend/public/favicon.svg` (amber gradient tile, cream cup, chai surface, steam). Linked it in `index.html` with `theme-color` and `description` meta tags. Removed `public/.gitkeep`.
- Check: the served HTML contains `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, and `/favicon.svg` returns `200 image/svg+xml` (1,268 bytes). The build copies it to `dist/`.
- Visual check at 16/32/128 px and on light and dark tab-bar mockups. **Note:** in the automated Chrome tab, `link[rel=icon]` read back as a `data:` arrow icon. The Claude in Chrome extension replaces the favicon of tabs it controls, so the real tab icon must be confirmed in a normal browser tab.

### 3. Hero chai cup. Commit `cac094d`
- New `src/components/home/ChaiCup.jsx`: an inline SVG with a shaded ceramic cup and saucer, milky chai (radial gradient, malai ring, masala specks, shimmer highlight), a KADAK band, and cardamom and cinnamon garnish. Five steam wisps with a vertical fade gradient and blur. Gradient ids come from `useId()` with unsafe characters stripped.
- `src/index.css`: `.chai-*` classes and keyframes (`chai-steam-rise`, `chai-steam-flow`, `chai-shimmer`, `chai-glow`). Hovering lifts the cup and brightens the steam. Under `prefers-reduced-motion` the cup animations are off, the steam is static and visible, and there is no lift. Removed the old `--animate-steam` / `@keyframes steam`.
- `Hero.jsx`: the visual now sits on a dark warm backdrop with a light pool. The story card sits lower and narrower on phones.
- `tests/ChaiCup.test.jsx`: decorative `aria-hidden`, 5 wisps, unique url-safe ids, and every `url(#…)` reference resolves.

**Error 1: shell command substitution mangled a code comment.** I wrote the Hero edit through a `node -e` script inside bash. A comment containing backticks (`` `group` ``) was run by bash as a command (`group: No such file or directory`), leaving the comment as `//  lets the cup react…`. Caught from the bash error and by inspecting the line. Fixed with the Edit tool.

**Problem 2: the story card covered the saucer on phones.** The 375 px screenshot showed the card hiding the left half of the saucer and the cardamom. Fix: `-bottom-12 max-w-[12.5rem] p-3.5` below `sm`; `sm` and above unchanged.

**False alarm: "2 animations running" under the reduced-motion check.** On a re-check they were the cup and steam hover-out *transitions*, still finishing because the mouse had just moved away. A clean re-check showed 0 running animations.

### 4. Verification
| Check | Result |
|-------|--------|
| Dev server | The developer's own Vite server (PID 9772, started 14:48) was already on :5173, so my `--strictPort` instance exited ("vite:command-lock"). I used the existing server and did not stop it. |
| Animations (desktop) | 12 SVG animations running (5 rise, 5 flow, shimmer, glow); **60 fps** measured over 2 s; frames 1.5 s apart show the steam moving |
| Hover | `.chai-cup` transform `translateY(-6px)`, steam opacity 1 |
| Reduced motion (the real media-query rules applied unconditionally) | 0 SVG animations running; wisps `animation: none`, opacity 1 (static steam visible) |
| Mobile | Screenshots at 320, 375 and 768 px: cup, steam and saucer visible |
| Overflow regression | 6 routes × 7 widths (320–1440): **42/42 ok** |
| Navigation | Navbar "Stories" → `/#stories` scrolled to the section; CTA → `/submit`; empty submit shows 5 errors |
| Console | No errors or warnings after reload |
| `npm test` | **6 files, 32 tests passed** |
| `npm run build` | Built in 255 ms. CSS 56.56 kB (10.02 kB gzip), JS 401.95 kB (123.22 kB gzip); `favicon.svg` in `dist/` |
| `npm audit` | 0 vulnerabilities |
