# THCHI: Progress

Updated: 31/12/2026. This file records the current status. Rules are in [CLAUDE.md](../CLAUDE.md).

## Where things stand

- **Milestone:** 1, Study and review, in the dev environment. No domain or server yet.
- **Done:** step 0, project setup.
- **In progress:** step 1, [US-101](tasks/us-101-register-otp.md), on branch `feat/us-101-register-otp`. The UI is approved and the backend is built and reviewed. It waits for the user to try the screens (Stop 3). US-101 is committed locally, not pushed; the move to `features/` is not committed yet.
- **Next:** Stop 3, then commit the move when the user asks, then US-102.

| Step | Stories | Status |
|---|---|---|
| 0 | Project setup, FSRS-6 review schedule, `courses` table | Done |
| 1 | US-101 | Built, waiting for Stop 3 |
| 1 | US-102, 201, 202 | Not started |
| 2–6 | See [user stories](user-stories-milestone-1.md) section 10 | Not started |

## US-101 in detail

### Done

- Plan approved, and the UI approved by the user (Stop 2).
- Registration screen, OTP screen, and placeholder pages for `/login` and unknown paths. The home page greets the signed-in learner.
- Shared Zod schemas for registration, OTP, session and the common API error.
- Compared with the design images in Playwright at 1280×1024: main blocks are within about 1 px. Also checked: field errors, pasting a code, resending, reloading, the return path, keyboard use and 360 px width.
- Libraries installed: React Hook Form and `@hookform/resolvers` (web); argon2, nestjs-zod, pg-boss, `@nestjs/jwt` and `cookie-parser` (API).
- Register, verify, resend and refresh APIs, the common error format, rate limits, the pg-boss worker and the dev email layer. The web app uses the real API; the mock is deleted.
- Migration `auth_register` applied to the dev and test databases.
- Code reviewed by the `code-reviewer` agent: no critical problems, and the confirmed problems in US-101 are fixed.
- `/health` and `healthSchema` removed.
- Repository pattern applied to the whole API: all queries moved out of services and the worker into `*.repository.ts`, with a test that guards the rule. No API, table or screen changed.
- Folders rearranged: `auth` and `users` are in `src/features/`, environment variables in `src/config/`. `otp-worker.ts` is now `send-otp.job.ts`. The repository and folder changes have not been through the `code-reviewer` agent.

D1 to D20 pass as automated tests. D21 to D26 were checked in a browser with `pnpm dev`.

### Files changed

| Where | Files |
|---|---|
| `packages/shared/src` | New `auth.ts`, `error.ts`; `index.ts` re-exports them |
| `apps/web/src/features/auth` | New: `pages/`, `components/`, `hooks/`, `lib/` (access token, return path, pending registration), `api/` (`authApi.ts` calls the API). Other features import only from its `index.ts` |
| `apps/web/src` | New `App.tsx`, `routes/`, `layouts/`, `components/`, `config/`, `lib/`, `assets/` (two mascots) and `features/home/`; changed `main.tsx`, `index.css`; deleted `api.ts` and `HomePage.tsx` (now in `features/home/`) |
| `apps/web/public/fonts` | Quicksand font and its licence |
| `apps/api` | New in `src`: `features/auth/`, `features/users/`, `config/` (`env.ts` moved here), `common/`, `rate-limit/`, `mail/`, `queue/`, `worker.ts`, `worker.module.ts`, `app.setup.ts`; new `prisma/transaction-runner.ts`, `test/auth-register.spec.ts`, `test/repository-pattern.spec.ts` and the migration `auth_register`; changed `schema.prisma`, `app.module.ts`, `main.ts`, `prisma.service.ts`, `vitest.config.ts`, `test/database.spec.ts`; deleted `src/health/` |
| Root | `pnpm-workspace.yaml` (argon2 may run its install script), `pnpm-lock.yaml`, and `package.json` in `apps/api` and `apps/web` |
| `docs/images` | Added by the user: `home_page.png`, `register.png`, `verify_otp.png`, `masscot.webp` |

### Decisions approved by the user on 31/12/2026

Q1 to Q5 are in the [task file](tasks/us-101-register-otp.md). The later ones are also in the task file and the technical design:

| Topic | Decision |
|---|---|
| Access token | `@nestjs/jwt`, 15 minutes. Passport for the guard, installed and written with the first API that needs sign-in |
| Refresh token | Lasts 30 days from sign-in. Not replaced on each use, so several open tabs do not sign each other out |
| Rate limits | New table `rate_limit_hits`; emails and IPs stored as HMAC |
| Resending a code | New column `otp_job_id` in `pending_registrations`, so the worker skips an outdated job |
| Storing OTPs | HMAC with a secret key, because a plain hash of 6 digits is easy to guess |
| Repository pattern | Services hold business rules only, repositories hold every query. Rules in `apps/api/CLAUDE.md` |
| Folders | One folder per feature in `src/features/`; `courses` replaces `content`, and `review` is separate from `study` |
| Banned names | Compared by whole words, ignoring case but not accents: "Admin Hà" is rejected, "Badminton" and "Quân Trí" are accepted |
| New environment variables | `JWT_SECRET` and `HASH_SECRET`. Claude adds random values to the end of `apps/api/.env` |
| Production | The worker refuses to start until Resend is set up |
| `users.password_hash` | May be empty, for Google accounts in US-102 |
| Edge cases marked "New" | All approved, along with the refresh API and the `.dev-mail/` folder |
| UI | No "repeat password" field. Input borders change colour smoothly, with a soft glow on focus |
| Mascots | Registration uses `masscot.webp`. The OTP screen uses a cut-out from `verify_otp.png` |

### Known problems

- **Set the trusted proxy before launch.** Behind a reverse proxy, every guest would share one IP and one limit of 20 registrations an hour. Set the exact number of proxies, not `true`.
- **Set `NODE_ENV=production` on the server.** The default is development, where the cookie has no `Secure` flag and OTPs go to the log.
- **argon2 stays on 0.44:** versions 0.45.0 and 0.45.3 crash Node 22.12 on this machine.
- **No favicon:** the browser console shows a 404 for `/favicon.ico`. Harmless.
- **OTP mascot** may look slightly blurred on high-resolution screens. A separate image file from the user would fix it.
- **Old rows are not cleaned up:** abandoned registrations (which hold password hashes), `rate_limit_hits` and expired `auth_sessions`. The hourly job (technical design 5.5) is outside US-101 but is needed before launch.
- **Decorative colours** in the registration artwork are written directly instead of as design tokens.

### Next steps

1. Stop 3: the user tries the screens with `pnpm dev`.
2. Commit the folder move when the user asks.
3. US-102. First settle where the sign-in lock is stored (see Open questions).

## Not in the source code yet

- **Approved libraries, not installed:** Zustand, Resend, exceljs, Playwright, Passport.
- **Worker:** sends OTPs only. Reminders and scheduled jobs come later.
- **Lint:** no command.
- **Tests:** only in `apps/api`. The integration tests are skipped when `TEST_DATABASE_URL` is missing.
- **Build:** test files are being compiled into `apps/api/dist`; this causes no errors.

## Open questions

| Question | Needed before |
|---|---|
| Sign-in lock after 5 wrong attempts: where is it stored, and is it by account or IP? | US-102 |
| APIs for uploading images and audio, and for publishing and hiding content | US-201, 202 |
| API for "Không nghe được lúc này" and how to store a skipped step | US-302 |
| Source of wrong options, never taken from other people's self-added words | US-402 |
| How to create the initial FSRS schedule for self-added words | US-502 |
| Audio generation service | US-502 |
| How to verify the email unsubscribe link without sign-in | US-702 |
| API for reading in-app notifications | US-205 |
| Which milestone covers Admins searching, locking and unlocking users? | Milestone 2 planning |
