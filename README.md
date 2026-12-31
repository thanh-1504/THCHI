# THCHI

An English vocabulary web app. Documents: [business analysis](docs/business-analysis.md), [milestone 1 user stories](docs/user-stories-milestone-1.md), [technical design](docs/technical-design.md), [progress](docs/PROGRESS.md).

## Requirements

- Node.js 22.12 or later
- PostgreSQL 17
- pnpm 10: `npm install -g pnpm@10`, or replace `pnpm` with `npx pnpm@10` in the commands below

## First run

1. Create a database named `thchi_dev` in PostgreSQL.
2. Copy `apps/api/.env.example` to `apps/api/.env` and fill in the PostgreSQL password.
3. Run:

```
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open http://localhost:5173. The message "API và cơ sở dữ liệu đang chạy" (the API and database are running) means it worked.

## Common commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Run the API (port 3000) and web (port 5173) |
| `pnpm test` | Run tests |
| `pnpm typecheck` | Check types |
| `pnpm build` | Build everything |
| `pnpm db:migrate` | Update the database structure |

Integration tests run only when `TEST_DATABASE_URL` points to a separate database that already has all tables.

## Structure

| Folder | Content |
|---|---|
| `apps/api` | NestJS, Prisma |
| `apps/web` | React, Vite |
| `packages/shared` | Shared Zod schemas |
