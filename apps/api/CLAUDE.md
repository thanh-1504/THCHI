# apps/api: backend rules

Extends the root `CLAUDE.md`. TD is `docs/technical-design.md`, BA is `docs/business-analysis.md`, US is `docs/user-stories-milestone-1.md`. KN means experience points.

## Code

- Relative imports must end in `.js`; without it the app fails at runtime (`tsconfig.json`).
- Call `ts-fsrs` only inside `src/scheduler/`. Do not change the FSRS configuration there, because it would break review schedules (TD 5.2).
- Do not edit `src/generated/` by hand. Prisma generates it.

## Layers

Controller → Service → Repository (TD 2). `test/repository-pattern.spec.ts` checks this.

- **Features** live in `src/features/<name>/`. One feature calls another through its exported service, never its repository: `auth` creates accounts through `UsersService.create(tx, data)`.
- **Repository** (`<table>.repository.ts`, next to its module): the only place that queries the database. It decides no business rule and throws no `ApiException`. Limits and times come in as parameters.
- **Service and worker:** business rules only. They never import `PrismaService` or the generated Prisma client. Take row types from `<name>.types.ts`, which declares only the fields the service needs and does not import Prisma.
- **Transactions:** the service opens one with `TransactionRunner.run` and passes `tx` to repositories, but never queries with `tx` itself.
- **Conditional updates stay one statement** inside the repository. Splitting one into a read and a write lets two requests at once both pass the check.
- **Database errors** such as `P2002` are turned into a plain result by the repository.
- `queue/otp-queue.ts` receives `tx` only so that pg-boss saves the job in the same transaction.

## Study and review sessions

- Completing a session writes all results in one transaction. A repeated request returns the earlier result and adds nothing (TD 5.1).
- An unfinished session must not change review schedules, levels, KN or streaks (BA section 4, US-305).

## Database

- Store times in UTC. The study date is a separate column in Vietnam time, based on the server clock only (TD 3, US-602).
- A word that any learner has saved can only be hidden, never deleted (BR-15).
- `audit_logs` is append-only (TD 3.4).
- Never edit an applied migration. Always create a new one.

## Security

- Store passwords, OTPs, reset tokens and refresh tokens only as hashes (TD 3.1, TD 6).
- Every Notebook and session query must filter by the signed-in user (TD 6, BR-12).
- Admin APIs check the role on the server, not just by hiding UI (TD 6).
- Rate-limit sign-in, OTP and forgot-password requests (TD 6).
- Check the type and size of uploaded files. For ZIP files, cap the unpacked size and block paths that escape the folder (TD 6).
- In dev, email is written to the log and a file by default, not actually sent (TD 5.4).
