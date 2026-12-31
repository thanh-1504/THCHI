# THCHI: Progress

Updated: 31/12/2026. This file records the current status. Rules are in [CLAUDE.md](../CLAUDE.md).

## Where things stand

- **Milestone:** 1, Study and review, in the dev environment. No domain or server yet.
- **Done:** step 0, project setup.
- **Next:** step 1, starting with [US-101](tasks/us-101-register-otp.md). No plan written yet; its UI is waiting for the user's images.

| Step | Stories | Status |
|---|---|---|
| 0 | Project setup, FSRS-6 review schedule, `courses` table | Done |
| 1 | US-101, 102, 201, 202 | Not started |
| 2–6 | See [user stories](user-stories-milestone-1.md) section 10 | Not started |

## Not in the source code yet

- **Approved libraries, not installed:** Zustand, React Hook Form, nestjs-zod, argon2, pg-boss, Resend, exceljs, Playwright.
- **Worker:** not built. It will share source code with `apps/api`.
- **Lint:** no command.
- **Tests:** only in `apps/api`. Two integration tests are skipped when `TEST_DATABASE_URL` is missing.
- **Build:** test files are being compiled into `apps/api/dist`; this causes no errors.

## Not in the project yet

- Git.
- Stitch UI images. When available, put them in `docs/images/`. That folder currently has only the sample progress bar.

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
