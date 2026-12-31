# THCHI

An English vocabulary web app. Documents: [business analysis](docs/business-analysis.md), [milestone 1 user stories](docs/user-stories-milestone-1.md), [technical design](docs/technical-design.md), [progress](docs/PROGRESS.md).

## Requirements

- Node.js 22.12 or later
- PostgreSQL 17
- pnpm 10: `npm install -g pnpm@10`, or replace `pnpm` with `npx pnpm@10` in the commands below

## First run

1. Create a database named `thchi_dev` in PostgreSQL.
2. Copy `apps/api/.env.example` to `apps/api/.env` and fill in the PostgreSQL password, `JWT_SECRET` and `HASH_SECRET`. The file shows how to create the two secrets.
3. Run:

```
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open http://localhost:5173/register and create an account. In dev, emails are not sent: the worker writes them, including the 6-digit code, to the log and to a new file in `apps/api/.dev-mail/`.

## Common commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Run the API (port 3000), the background worker and web (port 5173) |
| `pnpm test` | Run tests |
| `pnpm typecheck` | Check types |
| `pnpm build` | Build everything |
| `pnpm db:migrate` | Update the database structure |

Integration tests run only when `TEST_DATABASE_URL` points to a separate database that already has all tables. They delete the accounts in that database, so never point it at the dev database. After each new migration, update the test database too. In PowerShell:

```powershell
cd apps/api
$env:DATABASE_URL = node --env-file=.env -p "process.env.TEST_DATABASE_URL"
npx prisma migrate deploy
Remove-Item Env:DATABASE_URL
```

## Structure

| Folder | Content |
|---|---|
| `apps/api` | NestJS API and background worker, Prisma |
| `apps/web` | React, Vite |
| `packages/shared` | Shared Zod schemas |
