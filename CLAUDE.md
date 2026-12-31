# THCHI

## 1. Project

THCHI is a web app for Vietnamese speakers learning English vocabulary: study by lesson, save words to the Notebook (Sổ tay), review on an FSRS schedule, and later practice with AI. There are two roles: Learner (Người học) and Admin. Current status, work in progress and open questions are in `docs/PROGRESS.md`.

## 2. Tech stack

Versions come from the `package.json` files. If they differ, `package.json` is right and this file is wrong.

| Part | Technology |
|---|---|
| Base | Node >=22.12, pnpm 10.34.11, TypeScript ~5.9.3, ES modules |
| `apps/api` | NestJS ^11.2.16, Prisma ~7.10.1 (`@prisma/adapter-pg`), PostgreSQL 17, ts-fsrs ~5.4.2, Zod ^4.6.7 |
| `apps/web` | React ^19.3.1, Vite ^8.4.6, Tailwind CSS ^4.3.5, React Router ^7.18.8, TanStack Query ^5.109.0, Axios ^1.7.0 |
| `packages/shared` | Zod ^4.6.7 |
| Testing | Vitest ^5.1.2 |

## 3. Monorepo structure

| Folder | Role |
|---|---|
| `apps/api` | NestJS API, Prisma schema and migrations, background worker. Its own rules are in `apps/api/CLAUDE.md` |
| `apps/web` | React UI for guests, Learners and Admins |
| `packages/shared` | Zod schemas and types shared by the API and the web app |

Allowed import directions:

```
apps/web ──► packages/shared ◄── apps/api
```

- `apps/web` and `apps/api` do not import from each other. The web app calls the API over HTTP only.
- `packages/shared` does not import from `apps/*`.

Source: `docs/technical-design.md` section 2.

## 4. Commands

Run from the repo root. If pnpm is not installed, replace `pnpm` with `npx pnpm@10.34.11`.

| Task | Command |
|---|---|
| Run the API (3000) and web (5173) | `pnpm dev` |
| Build everything | `pnpm build` |
| Type check | `pnpm typecheck` |
| Run all tests | `pnpm test` |
| Run one test file | `pnpm --filter @thchi/api exec vitest run src/scheduler/scheduler.service.spec.ts` |
| Generate the Prisma client | `pnpm db:generate` |
| Create and apply a migration in dev | `pnpm db:migrate --name migration_name` |
| Apply existing migrations | `pnpm --filter @thchi/api db:deploy` |

- **A command not in this table does not exist yet**, lint for example. Do not report it as run.
- **New machine:** run `pnpm db:generate` and `pnpm --filter @thchi/shared build` before type checking or testing.
- **After editing `packages/shared`:** rebuild it unless `pnpm dev` is running, because the API and web app read from `dist`.
- **Integration tests:** skipped when `TEST_DATABASE_URL` is missing. It must point to a separate database, never the dev database. When reporting results, state how many tests were skipped.

## 5. Which file to read for which task

| Task | Read |
|---|---|
| Start a session, see where things stand | `docs/PROGRESS.md` |
| The user asks to do a task | The matching file in `docs/tasks/` |
| Install, first run | `README.md`, `apps/api/.env.example` |
| Start a user story | That story in `docs/user-stories-milestone-1.md` and the BR codes it cites |
| Choose the next task | `docs/PROGRESS.md`, `docs/user-stories-milestone-1.md` section 10 |
| Look up a business rule (BR-xx) | `docs/business-analysis.md` section 4 |
| Look up an edge case | `docs/business-analysis.md` section 5 |
| Check whether work belongs to the current milestone | `docs/PROGRESS.md`, `docs/user-stories-milestone-1.md` section 1, `docs/business-analysis.md` section 6 |
| Any backend work | `apps/api/CLAUDE.md` |
| Add tables, columns, migrations | `docs/technical-design.md` section 3, `apps/api/prisma/schema.prisma` |
| Add or change an API | `docs/technical-design.md` section 4, `packages/shared/src` |
| Study sessions, review sessions, grading | `docs/technical-design.md` section 5.1, US-301 to US-305, US-401 to US-405 |
| Review schedule, levels | `docs/technical-design.md` section 5.2, `apps/api/src/scheduler/` |
| Streaks, streak shields | `docs/technical-design.md` section 5.3, US-602, US-603 |
| Email, background jobs | `docs/technical-design.md` sections 5.4 and 5.5, US-701, US-702 |
| Sign-in, permissions, file uploads | `docs/technical-design.md` section 6, US-101 to US-103 |
| Build or change any screen | UI design images in `docs/images/` |
| Screen list, frontend state | `docs/technical-design.md` section 7, `docs/user-stories-milestone-1.md` section 9 |
| Progress bar | US-302, `docs/images/thanh-tien-trinh.png` |
| Upgrade or add a library | `docs/technical-design.md` section 1 |

## 6. Mandatory rules

These apply to the whole project. Backend rules are in `apps/api/CLAUDE.md`; read that file before planning or changing backend code.

TD is `docs/technical-design.md`. BA is `docs/business-analysis.md`. US is `docs/user-stories-milestone-1.md`. KN means experience points.

**Code and API**
- Do not upgrade the major version of NestJS, Prisma, ts-fsrs, React Router or TypeScript. Keep `prisma`, `@prisma/client` and `@prisma/adapter-pg` on the same version (TD 1.2).
- The server decides KN, levels, streaks and access rights. Never trust data from the browser (US section 9).
- Question schemas must not contain the correct answer. Return the answer only after grading (TD 5.1).
- The API returns errors in one common format, declared in `packages/shared`.
- Every business rule implemented in code needs a test that cites its BR or US code.

**One file, one purpose**
- Each file holds one component, hook, service, repository, or group of functions that do the same job. Move anything with another purpose to its own file.
- A page only puts parts together. It does not contain forms, illustrations or child components.
- In `apps/api`, put interfaces and types in `<name>.types.ts`, not in controller, service or repository files.
- Exception: Props used by only one component stay in that component's file.

**Security and data**
- Do not run `prisma migrate reset` or any command that deletes data without asking the user first.
- Do not commit `.env` (`.gitignore`).
- Do not log passwords or tokens. OTPs may be logged in dev only.
- Keep the access token in page memory and the refresh token in an httpOnly cookie. Do not store tokens in localStorage (TD 6).
- Words a learner adds themselves are private. Other learners must not see them (BR-12).
- Do not send learners' names or emails to AI services (BA section 6).

## 7. Workflow

Do one small part at a time, usually one screen or one story. Build the UI before the backend.

**Tasks:** when the user asks to do a task, find its file in `docs/tasks/` and read all of it first. The file defines the scope; do not go beyond it. The steps and stops below still apply.
- Before planning: read the references it lists and check that every dependency is done.
- When verifying: run the command for each "Done when" condition and report pass or fail one by one. A skipped test is not a pass.
- Stop and ask if no file matches, several match, a dependency is not done, a condition cannot be checked, or the file conflicts with the docs.
- New task files follow `docs/tasks/_template.md`.

1. **Explore:** read the docs listed in section 5 and the related code. Change nothing.
2. **Plan:** state the scope, files to change, tables and APIs involved, libraries to install, and how to verify.
   **⛔ Stop 1: wait for the user to approve the plan.**
3. **Implement the UI:** write the Zod schemas in `packages/shared`, then build the screen with mock data that follows those schemas.
   **⛔ Stop 2: wait for the user to review and approve the UI.**
4. **Implement the backend:** build the API and database against the same schemas, replace the mock data with the real API, and delete the mock data.
5. **Verify:** actually run `pnpm typecheck`, `pnpm test` and `pnpm build`, and check each acceptance criterion of the story. Report the commands run, their results, and anything that could not be checked. Never report a pass for a command that was not run.
   **⛔ Stop 3: wait for the user to try the screen.** Once approved, update `docs/PROGRESS.md` before moving to the next part.

If a part has no UI, skip step 3 and Stop 2. If it has no backend, skip step 4.

## 8. Limits

- Do not change business rules, architecture or the tech stack on your own.
- Do not add libraries on your own. Name approved libraries (TD 1) that are not installed yet in the plan; ask separately about any library not on that list.
- If the docs conflict, are incomplete, or differ from the code, stop and ask. Do not pick a side yourself.
- Do not build features from later milestones unless asked.
- Commit or push only when the user asks.