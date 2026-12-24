# core/src/db

## Purpose

Drizzle ORM schema, DB client and Zod input validation for Cloudflare D1 (`diemtua-db`), shared by `apps/web` and `apps/admin`.

## Ownership

- `index.ts` owns the `drizzle(env.DB, { schema })` instance (server-only, imports `cloudflare:workers`).
- `schema/` owns the database source of truth: `auth.ts` (Better Auth; singular table keys), `locations.ts`, `reviews.ts`, `submissions.ts`, `articles.ts` (knowledge library `article` rows); `index.ts` re-exports.
- `validation.ts` owns Zod schemas for all app API inputs; `validation.test.ts` covers them.
- Migrations live in `apps/web/migrations/`; `apps/web/drizzle.config.ts` points schema at `packages/core/src/db/schema/index.ts`.

## Local Contracts

- **Never delete or overwrite data without the user's explicit request.** No `DROP`, `DELETE`, `TRUNCATE`, bulk `UPDATE`, `drizzle-kit drop`, or schema edit that removes a table/column without confirming with the user first. `db:query` is read-only (`SELECT`/`PRAGMA`) unless the user explicitly asks for a write. After `db:generate`, read the SQL and refuse to apply any migration containing `DROP` unless the user approved that loss. `db:reset:local` only wipes local `apps/web/.cloudflare/state`; never reset, delete or recreate remote D1 `diemtua-db` (`1e44889c-1b6f-4acb-b6ec-a533e74fbaca`).
- Change schema at `schema/*.ts` only; never hand-edit `apps/web/migrations/` or applied SQL. Run `cd apps/web && pnpm db:generate`, review SQL, then `pnpm db:migrate:local` (and `pnpm db:migrate:remote` after review).
- Never use `drizzle-kit push` against D1. Do not use `cf d1 migrations create` for these migrations.
- Auth schema keys stay `user`, `session`, `account`, `verification` (Better Auth adapter `usePlural: false`). Keep Better Auth timestamps as `integer(..., { mode: "timestamp_ms" })`; app code passes `Date` objects.
- `user.role` is `"parent" | "admin"`; signups default to `"parent"` and Better Auth `input: false` prevents client assignment. `user.username` is nullable unique, normalized lowercase by the Better Auth username plugin.
- Business tables: `location` (map directory, id slug PK), `savedLocation` (PK userId+locationId), `locationVerification` (locationId PK override), `review`, `contribution`, `report`, `article` (`slug` PK; `kind`/`category` text, dates `YYYY-MM-DD`, `references`/`sections` JSON; shared types/constants in `lib/knowledge.ts`, validation `saveArticleSchema`/`deleteArticleSchema`). Location IDs refer to `location.id`; location rows are seeded from `packages/core/src/data/locations.ts` and managed through admin actions.
- `cf d1 query --local` is unsupported (404); inspect local D1 via the sqlite file under `apps/web/.cloudflare/state/v3/d1/miniflare-D1DatabaseObject/`. `pnpm db:reset:local` wipes local state and reapplies all migrations.
- Validation errors are surfaced to users in Vietnamese via Zod messages; keep new fields validated here. User create/update accept username-only accounts (`username` 3–30 `[a-z0-9_.]`); `placeholderEmail`/`publicEmail` in `lib/username.ts` keep the non-null `email` column internal and hidden from UI.

## Work Guidance

- Adding a table: create/extend a module in `schema/`, export from `index.ts`, add Zod schemas in `validation.ts`, generate a migration from `apps/web`, apply locally, test, then remote.
- Adding a Better Auth field: update `auth.ts` schema + `packages/core/src/lib/auth.ts` config together, then generate a migration.
- Prefer relative imports inside this package (`../../lib/categories`) because apps resolve it through `@diemtua/core/*` exports.

## Verification

- `cd packages/core && pnpm test` (uses `packages/core/vitest.config.ts`, not Vite's Cloudflare plugin — do not remove it or Vitest fails with `module is not defined`).
- `cd packages/core && pnpm typecheck`
- `cd apps/web && pnpm db:migrate:local` then query local SQLite or run dev smoke.

## Child DOX Index

- None.
