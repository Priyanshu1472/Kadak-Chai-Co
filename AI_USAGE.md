# AI Usage

An honest record of how AI tools were used on this project. Only real prompts, models, and mistakes are listed. This file is updated each session.

---

## Tools and Models Used

| Session | Date | Tool | Model | Used for |
|---------|------|------|-------|----------|
| S1 | 2026-12-05 | Claude Code (CLI, Windows) | Claude Opus 5.5 (`claude-opus-5-5`) | Repo inspection, frontend/backend scaffolding, config, documentation |
| S2 | 2026-12-05 | Claude Code (CLI, Windows) + Claude in Chrome extension | Claude Opus 5.5 (`claude-opus-5-5`) | Frontend UI components/pages, tests, browser-based responsive checks, documentation |
| S3 | 2026-12-05 | Claude Code (CLI, Windows) + Claude in Chrome extension | Claude Opus 5.5 (`claude-opus-5-5`) | SVG favicon, animated hero chai cup, animation/responsive checks, splitting the exported logs, documentation |
| S4 | 2026-12-05 | Claude Code (CLI, Windows) + Claude in Chrome extension | Claude Opus 5.5 (`claude-opus-5-5`) | PostgreSQL diagnosis, Prisma model/migration, entries API, security/error handling, backend tests, frontend API connection, E2E check, documentation |
| S5 | 2026-12-05 | Claude Code (CLI, Windows) + a `web-fetch` helper agent (read Groq docs) | Claude Opus 5.5 (`claude-opus-5-5`) | Groq AI moderation (prompt, JSON schema, Zod validation, fallback), MOCK_AI, migration, tests, live Groq checks, S3 log trimming, documentation |
| S6 | 2026-12-05 | Claude Code (CLI, Windows) + Claude in Chrome extension | Claude Opus 5.5 (`claude-opus-5-5`) | Admin authentication (server-side sessions, HTTP-only cookies), admin API, dashboard on real data, manual moderation, tests, E2E check, S4/S5 log trimming, documentation |

Planned: the Groq API will be used *inside the product* (a runtime feature) in a later phase. That is not a development tool, so it is not counted here.

---

## Important Prompts

### Prompt 1 (S1): Project initialization
> Act as a Senior Full Stack Developer. Start of my project *Kadak Chai Co. – #MyChaiBreak AI Campaign Platform*
>
> Tech Stack: Frontend: React, Vite, JavaScript, Tailwind CSS · Backend: Node.js, Express.js · Database: PostgreSQL, Prisma ORM · Validation: Zod · Testing: Vitest · AI: Groq API (later phase). Do not use TypeScript, Next.js, MongoDB or Firebase.
>
> Tasks: 1. Inspect the working directory and initialize Git if required. 2. Create separate `frontend/` and `backend/` applications with a clean, scalable folder structure. 3. Configure package.json files, basic scripts, `.env.example` and `.gitignore`. 4. Create these documentation files: README.md, DEVELOPMENT_LOG.md, AI_USAGE.md, AI_SESSIONS.json. 5. Create an `ai-logs/` folder … 6. Make meaningful Git commits as work progresses …
>
> Scope: Only complete project initialization, folder structure, configuration and documentation setup. Do not build application features yet. … Stop and wait for my approval.

*(Shortened here. The full text is in `ai-logs/S1-claude-code.md` once exported.)*

### Prompt 2 (S2): Frontend interface
> Act as a Senior React Developer and UI/UX Designer. Now implement the complete frontend interface using the existing React, Vite, JavaScript and Tailwind CSS setup.
>
> Design direction: warm chai-inspired colour palette (amber, cream, brown, off-white), attractive typography, modern cards/buttons/forms, subtle animations, fully responsive, consistent branding.
>
> Pages: 1. Home (navbar, hero, intro + CTA, how it works, featured stories, footer). 2. Story submission form (full name, city, email or phone, story max 300 chars, consent, character counter, validation, loading/success/error states). 3. Admin login UI. 4. Admin dashboard UI (sidebar, stat cards, submission table with search and status filters, entry details with AI decision placeholders, approve/reject UI).
>
> Rules: reusable components, JavaScript only, mock data where APIs are missing, no backend work … Final verification: run dev server, tests and build, fix errors, verify responsiveness and navigation …

*(Shortened here. The full text is in `ai-logs/S2-claude-code.md`.)*

### Prompt 3 (S3): Favicon and realistic chai cup
> Continue improving the existing Kadak Chai Co. – #MyChaiBreak frontend. Do not rebuild the application or disturb existing working features.
>
> 1. Add Favicon: create a custom favicon matching Kadak Chai Co. branding … verify that it appears in the browser tab.
> 2. Improve the Tea Cup Section: … redesign it to look like a realistic cup of hot Indian chai … animated steam rising naturally in smooth, flowing waves … warm lighting, subtle shadows and depth … respect reduced-motion preferences. Just avoid unnecessary heavy animations.
> 3. Verification: check the favicon, test the animation on desktop and mobile, ensure nothing breaks, run the production build …

*(Shortened here. The full text is in `ai-logs/S3-claude-code.md`.)*

### Prompt 4 (S4): Backend development
> Start Phase 3: Backend Development for Kadak Chai Co. First inspect the existing project structure … Reuse existing code and dependencies.
>
> Tech stack: Node.js + Express.js, local PostgreSQL 18.7 (already installed through Scoop on Windows), Prisma ORM, JavaScript, Zod.
>
> Tasks: check whether the local PostgreSQL server is running … configure DATABASE_URL in backend/.env, never expose or commit credentials … Prisma campaign entry model … POST /api/entries with Zod validation and persistence … GET /api/entries/:slug for approved public entries only … error handling, security middleware … AI moderation in mock/pending mode … connect the existing frontend form without changing the completed UI … tests for validation, successful submission, database errors, duplicate slugs and public entry access.
>
> If PostgreSQL is not running or database credentials are unavailable, stop and guide me through the setup instead of assuming it works.

*(Shortened here. The full text is in `ai-logs/S4-claude-code.md`.)*

### Prompt 5 (S5): AI moderation
> AI Moderation Integration for Kadak Chai Co. First inspect the existing backend, Prisma schema, submission flow, frontend integration, tests and documentation. Reuse existing code. Do not rebuild completed features.
>
> Tasks: integrate Groq API for AI-based moderation … structured AI response with decision (approved or rejected), reason, category (funny, nostalgic, wholesome or other), caption (maximum 12 words) … validate every AI response using Zod … if Groq fails, times out or returns an invalid response, preserve the submission and set its status to pending_review … MOCK_AI mode … tests … AI moderation runs automatically when a user submits a story.
>
> Important: never expose or hardcode API keys. Do not change the completed frontend design. Keep existing database records and APIs compatible. Do not implement admin authentication or dashboard integration yet. Do not introduce unnecessary dependencies.

*(Shortened here. The full text is in `ai-logs/S5-claude-code.md`.)*

### Prompt 6 (S6): Admin authentication and dashboard
> Admin Authentication and Dashboard Integration for Kadak Chai Co. First inspect the existing admin UI, backend APIs, Prisma schema, AI moderation flow and tests. Reuse completed work.
>
> Implement: secure admin login using ADMIN_USERNAME, ADMIN_PASSWORD and SESSION_SECRET from backend/.env … HTTP-only, secure and same-site session cookies with proper server-side authentication … login, logout and protected admin APIs … fetch real submissions from PostgreSQL … filters for approved, rejected and pending_review … manually approve or reject pending_review stories … story details, AI decision, reason, category and caption … dashboard statistics … public APIs never expose contact details or rejected/pending stories … backend and frontend tests.
>
> Important: do not change the existing frontend design unnecessarily. Never hardcode credentials or expose secrets. Preserve existing submissions and AI moderation functionality. Do not add unnecessary dependencies. … Do not start another phase.

*(Shortened here. The full text is in `ai-logs/S6-claude-code.md`.)*

### Prompt 7 (S7): Success screen, live story wall, shared validation
> Implement the next phase of Kadak Chai Co. based on the current completed codebase. First inspect the existing frontend, backend, APIs, Prisma schema, AI moderation flow, admin implementation and tests. Reuse existing functionality. Do not rebuild completed features.
>
> 1. Fix the submission success screen … use the actual status returned by the API (approved / rejected / pending_review) … Never assume a story is approved. 2. Connect the existing Story Wall to PostgreSQL … Do not redesign or recreate the existing UI … only approved stories … never expose email, phone number, consent details … pagination or load-more … loading, empty and error states … each story links to its existing public detail page. 3. Centralise duplicated validation … shared JavaScript module … backend validation authoritative … work with both Vite and Node.
>
> Important: do not change the technology stack … do not change the existing visual design … no mock data in production flows … browser-based end-to-end testing using actual PostgreSQL data … meaningful Git commits, do not push … stop and wait for approval.

*(Shortened here. The full text is in `ai-logs/S7-claude-code.md`. The prompt mentions a design screenshot; none was visible to the AI.)*

### Prompt 8 (S8): Final quality and submission-readiness audit
> Perform the final quality and submission-readiness audit of Kadak Chai Co. … Verify admin configuration in backend/.env without printing or exposing any secrets … Run complete backend and frontend tests and production builds. Test the complete user journey … Check security, environment variables, API error handling, private data exposure and production configuration. Fix only genuine issues found … Verify README.md, DEVELOPMENT_LOG.md, AI_USAGE.md and AI_SESSIONS.json … Identify missing AI conversation exports … Never fabricate AI logs, mistakes, commits or working hours. Check Git status, commit history and ensure no secrets or local database credentials are tracked. Do not deploy or push to GitHub. … Stop and wait for my approval.

*(Shortened here. The full text will be in `ai-logs/S8-claude-code.md`.)*

### Prompt 9 (S9): Editorial Story Wall with View story and Share
> Redesign the Stories Wall into a creative, editorial campaign gallery rather than a testimonial grid … Use the existing branding, colours and typography … category labels (Funny, Nostalgic, Wholesome) … Every card must include a View Story action opening /stories/:slug … Add a Share button on every card: use navigator.share with the individual story URL where supported; otherwise copy it to the clipboard and show "Link copied!" … Only approved stories, real API data, no fake stories … Preserve pagination, loading, empty and error states … Add or update tests for navigation and sharing … run the relevant frontend tests and production build, and report the files changed and verification results.

*(Shortened here. The full text will be in the exported log of this conversation.)*

*More prompts will be added as later sessions happen (target: 3–5 important prompts in total).*

---

## AI Mistakes Caught

### Mistake 1 (S1): Installed a release-candidate Prisma CLI that didn't match the client
- **What happened:** The AI ran `npm install -D prisma` without pinning a version. npm's `latest` tag for `prisma` pointed to `8.0.0-rc.40`, while `@prisma/client` installed as `7.10.1`. The result was a mismatched pre-release CLI.
- **How it was caught:** The AI checked `npm ls --depth=0` after installing, saw the versions differ, and confirmed the cause with `npm view prisma dist-tags`.
- **Fix:** `npm install -D prisma@7.10.1`. Verified with `npx prisma --version` (both 7.10.1).
- **Lesson:** Pin versions for packages that must stay in sync, and always read `npm ls` after installing.

### Mistake 2 (S2): Test hook bug, then a wrong diagnosis
- **What happened:** The AI wrote `beforeEach(() => vi.mocked(submitStory).mockReset())`. The arrow function without braces returns the mock, and Vitest runs a function returned from `beforeEach` as a **teardown**, so `submitStory()` was called again after the test. In the error-state test the mock throws, so the test failed with `Error: Network error.`
- **Second mistake on top:** The AI first claimed the cause was an "eagerly created rejected promise". It changed the test to `mockImplementation(async () => { throw … })`, which did **not** fix it.
- **How it was caught:** The first change didn't fix the failure. A standalone debug test proved the component worked. Step-by-step `console.log`s in the real test showed every assertion passing and the error arriving after the test body. That pointed to a hook.
- **Fix:** Braces in `beforeEach` in all 3 test files. The original `mockRejectedValue` was restored and passes.
- **Lesson:** Verify a hypothesis before calling it a fix. Watch for implicit returns in test hooks.

### Mistake 3 (S2): Layouts that overflowed at tablet / small-laptop widths
- **What happened:** The AI-designed footer used `text-4xl` for `#MyChaiBreak` in a 3-column grid. At 768px the text (262px) didn't fit its column (208px), and the whole page scrolled sideways. The submission detail page used `lg:grid-cols-3`, and at 1024px the Approve/Reject buttons (240px) didn't fit their 160px column.
- **How it was caught:** Unit tests and the build passed; neither checks layout. The problems were found by an overflow check at 7 widths in the browser. The AI's first overflow detector was also wrong twice: it blamed a decorative element that was already clipped, and it read `scrollWidth` after removing the iframe. Text-range measurement found the real cause.
- **Fix:** `text-2xl lg:text-4xl` on the footer hashtag. The detail grid switches to 3 columns only at `xl`, with `min-w-0` on its children. Re-check: 49/49 route/width combinations without overflow.
- **Lesson:** Passing tests and builds don't prove a layout works. Measure at real breakpoints, especially exactly at `md` / `lg`.

### Mistake 4 (S2, minor): Deleted a folder placeholder that was still documented
- The AI removed `frontend/src/hooks/.gitkeep` while cleaning placeholders, so the empty `hooks/` folder disappeared from git even though README lists it. Caught while reviewing the first commit's file list and restored in the docs commit.

### Mistake 5 (S3): Shell quoting broke a code comment
- **What happened:** The AI edited `Hero.jsx` through a `node -e` script inside bash. A comment containing backticks was treated by bash as command substitution (`group: No such file or directory`), and the word was silently removed from the comment.
- **How it was caught:** The bash error in the tool output, then inspecting the written line. The build had still passed, so a passing build alone would not have caught it.
- **Fix:** Corrected with a direct file edit. **Lesson:** don't pass source code containing backticks through shell-quoted scripts; use file-editing tools.

### Mistake 6 (S3): First mobile layout hid part of the new illustration
- **What happened:** With the new cup, the floating story card (positioned for the old design) covered half the saucer and the garnish at 375 px.
- **How it was caught:** Screenshot review of the 375 px and 768 px iframes.
- **Fix:** On phones the card sits lower and narrower; tablet and desktop are unchanged.

### Mistake 7 (S4): Wrong conclusion about database authentication
- **What happened:** The AI read `pg_hba.conf` in the Scoop data folder, saw `trust`, and concluded no password was needed. The running server actually used a different data directory and required a password, so the next `psql` call hung at a hidden password prompt.
- **How it was caught:** The hang, then `psql -w` returned `fe_sendauth: no password supplied`. The Scoop folder had no `postmaster.pid`, which proved it wasn't the active data directory.
- **Fix:** Stopped and asked the developer to create the role and database themselves, as the prompt required. **Lesson:** confirm which instance is running (`postmaster.pid`, `data_directory`) before trusting its config files.

### Mistake 8 (S4): Test config broke when `TEST_DATABASE_URL` was empty
- **What happened:** `vitest.config.js` used `process.env.TEST_DATABASE_URL ?? dummyUrl`. An empty `TEST_DATABASE_URL=` (the normal "no test DB" setup) stayed `''`, `DATABASE_URL` became empty, and env validation called `process.exit(1)` in 3 test files.
- **How it was caught:** Deliberately running the suite without a test DB. The count was 25 instead of 39 passed + 5 skipped. The first `grep` of the output hid the failures, and the full output showed them.
- **Fix:** `||` instead of `??`. Verified both modes (44/44 with the DB; 39 + 5 skipped without).

### Mistake 9 (S4): Test assertion that matched normal story text
- The AI checked that the public response contained no private fields with `not.toMatch(/…|ai/i)`. "ai" also matches "ch**ai**", so a correct response failed. Caught by the failing test's output; replaced with an exact key-list assertion.

### Mistake 10 (S4): Shell write caused the dev server to serve an empty module
- **What happened:** The AI rewrote `storyService.js` with `cat > file` (truncate, then write) while the developer's Vite dev server was running. Vite's watcher read the empty file and kept serving an empty module, so the app rendered a blank page ("does not provide an export named 'submitStory'").
- **How it was caught:** During the end-to-end browser test. Unit tests and the build passed, because they read the file from disk. `curl` of the served module showed an empty body.
- **Fix:** `touch` the files to trigger a reload. **Lesson:** prefer atomic edits (the Edit tool) while a dev server is watching.

### Mistake 11 (S4): Stopping the background task left the backend running
- Stopping the `npm run dev` background task left the `node --watch` process and its child on port 5000 (Windows doesn't kill child processes here). Caught with `netstat` before testing the "backend down" case. The PIDs were verified as the AI's own (created at the moment it started the server) and then stopped.

### Avoided problem (not counted as a mistake)
- Before running `prisma init` in the repo, the AI ran it in a temporary folder first. It produced a TypeScript config and extra agent-skill folders, so the AI wrote `prisma.config.js` by hand instead.

---


### Mistake 12 (S5): A stray command blocked the terminal
- A shell command written by the AI contained a leftover `python -` between two steps. It waited for keyboard input until the 120-second tool timeout, so the second step (reordering `.env.example`) did not run.
- **Caught by:** the tool timeout message. **Fix:** stopped the task, confirmed no Python process remained, checked that the first step had been applied correctly, and ran the missing step on its own.

### Mistake 13 (S5): Windows-incompatible command in the secret scan
- The AI's secret-scan script used `execSync('git diff …; git ls-files …')`. On Windows `execSync` uses `cmd.exe`, where `;` is not a command separator, so git failed with `ambiguous argument 'HEAD;'`. The scan crashed instead of reporting, so nothing was assumed to be clean. **Fix:** two separate `execSync` calls. The rerun found no secrets.


### Mistake 14 (S6): Database URL written to a temporary file
- While preparing the browser check, the AI saved the test database URL to a scratchpad file. The URL contains the PostgreSQL password, and the file wasn't needed. It was outside the repo, never printed or committed, and deleted in the next command. **Lesson:** pass secrets between commands through environment variables only, never files.

### Mistake 15 (S6): The same orphaned-process problem as Mistake 11
- Stopping the temporary Vite task again left its `node vite.js` child listening (port 5174). The lesson from S4 had not been applied up front.
- **Caught by:** the `netstat` check after cleanup. **Fix:** confirmed by command line that it was the temporary server, then stopped it. **Lesson:** start servers with `node` directly instead of through `npx`/`npm`, or always check the port after stopping.

### Mistake 16 (S6): PowerShell 7 syntax in Windows PowerShell 5.1
- A cleanup command used the `??` operator, which Windows PowerShell 5.1 does not have. The script failed to parse, so nothing ran (safe failure). Rewritten with `if`.

### Mistake 17 (S6): Test quality slips caught before commit
- A frontend test helper used `getByText('Approved')`, which matched the stat card, the filter tab and the status badges. The test failed and the helper was narrowed to the card label.
- A backend test was named "does not let a cookie for another path or a tampered token in" but only tested a tampered token. Renamed so the name matches what is checked.

### Mistake 18 (S7): Shared schema made the frontend bundle 75% larger
- Passing the whole Zod namespace (`z`) into the shared factory stopped Vite from tree-shaking Zod. The JS bundle grew from 402.76 kB to 705.37 kB (all Zod locales), and the change had already been committed (`30b72cd`).
- **Caught by:** comparing the build size with S6, then building the old and new files and counting locale strings. **Fix:** `0807584` passes only the five builders used. Bundle back to 403.58 kB.

### Mistake 19 (S7): Wrong assumption about the backend's startup checks
- To test a real `pending_review`, the AI restarted the temporary backend with `MOCK_AI=false` and no key. `env.js` correctly refuses that and the server exited. Fixed with a scratchpad `fetch` stub for that one process (no network call, no code change).

### Mistake 20 (S7): Orphaned Vite process, third time
- Stopping the temporary Vite task again left its `node vite.js` child on :5174, despite the lesson in Mistakes 11 and 15. The servers were still started through `npx`. **Caught by** the port check after cleanup; verified by command line and start time, then stopped.

### Mistake 21 (S7): Small test and script slips
- A story-page test rendered two pages and used `findAllByRole`, which resolved as soon as the first heading appeared, so its count was wrong. Split into separate tests.
- A Node patch script failed because `git checkout` had rewritten the file with CRLF line endings; nothing was changed by the failed step, and the edit was redone with the Edit tool.

### Mistake 22 (S8): Chrome autofill sent the developer's saved login to the local test server
- In the admin E2E check, the AI typed into the login form by clicking the fields. Chrome autofilled the developer's saved email into the username field and replaced the typed test password with the developer's saved password, and that attempt was submitted. It went only to the temporary backend on `localhost:5057` (this machine), was rejected, and nothing was stored or logged (the backend doesn't log request bodies; no session was created).
- The same autofill had happened in S6, where it was caught before submitting. **Lesson not applied:** the fields should have been set by script and checked before every submit. After this, the AI no longer used that form: it signed in with a `fetch` call to the same endpoint using the throwaway test credentials only.

### Mistake 23 (S8): A regression test that does not reproduce the bug
- The new test for the admin search fix (fast typing) also passes on the old code: jsdom's `MemoryRouter` updates the URL synchronously, so the race only happens in a real browser. This was found by running the test against the old code. It was kept as a behaviour test, with a comment saying so, and the fix was verified in Chrome.

### Mistake 24 (S9): Layout gaps found only in the browser
- The first featured-tile design left a large empty area below the story on desktop, and on mobile the story count and the "Add your chai break" button wrapped onto two lines. The tests passed, so these showed up only in the Chrome screenshots. Both were fixed before the commit.
- The browser check had to use a throwaway stub API because the local PostgreSQL server was not accepting connections. This is recorded so the check isn't mistaken for a real-database run.

## Work Written or Rewritten Manually

| Session | What | By |
|---------|------|----|
| S1 | *(none yet)* All S1 files were generated by Claude Code. The developer is reviewing them. | – |
| S2 | *(none yet)* All S2 UI code, tests and docs were generated by Claude Code. The developer is reviewing them. | – |
| S3 | *(none yet)* Favicon, ChaiCup and docs were generated by Claude Code. The developer ran `/export` for the logs. | – |
| S4 | Database setup only: the developer created the `kadak_app` role and the `kadak_chai` database, and wrote the `DATABASE_URL` themselves (credentials never shared with the AI). All backend code, tests and docs were generated by Claude Code. | Developer |
| S5 | *(none)* The Groq API key was created by the developer and was already in `backend/.env` when the AI first checked; the AI only checked that it exists and starts with `gsk_`, never its value. All code, tests and docs were generated by Claude Code. The developer ran `/export` for the S3 log. | Developer |
| S6 | *(none)* The developer ran `/export` for the S4 and S5 logs. The admin credentials are **not set yet**: the developer must choose `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `SESSION_SECRET` and add them to `backend/.env`. All code, tests and docs were generated by Claude Code. | Developer |
| S7 | *(none)* The developer ran `/export` for the S6 log and has now set the admin values in `backend/.env`. Uncommitted real-looking values found in `backend/.env.example` were reset to placeholders by the AI (they were already in `.env`). All code, tests and docs were generated by Claude Code. | Developer |
| S8 | *(none)* The developer ran `/export` for the S7 log. All fixes, tests and docs were generated by Claude Code. | Developer |

*The developer should list here any file or section they write or rewrite themselves in later sessions.*
