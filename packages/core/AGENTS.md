# core

## Purpose

`@diemtua/core`: shared server/auth/data layer for `apps/web`, `apps/admin` and `apps/backend` — Drizzle D1 schema and client, Zod validation, runtime-neutral Better Auth factory and env-bound auth config, app API state/actions, static location data and pure domain types/helpers.

## Ownership

- `src/db/` — Drizzle schema (`schema/`), DB client (`index.ts`), Zod mutation validation (`validation.ts`, tests)
- `src/lib/` — Better Auth server (`auth.ts`) via runtime-neutral `createAuth` factory (`auth-factory.ts`, exported as `@diemtua/core/auth/create` for `apps/backend`, registers the Better Auth username plugin), auth client (`auth-client.ts`, `usernameClient` + `signInWithIdentifier`), app types (`app-types.ts`), categories/verification metadata (`categories.ts`), knowledge article types/constants (`knowledge.ts`), pure geo/date helpers (`geo.ts`), username/placeholder-email helpers (`username.ts`)
- `src/server/` — app API `getAppState` and `handleAppAction` mounted by both apps at `/api/app/$`
- `src/data/locations.ts` — `Location`/`Review`/`Professional` types, `REVIEW_METRICS`, and seed data for the D1 `location` table (runtime data comes from `location`; knowledge article types/constants live in `src/lib/knowledge.ts`)
- `src/env.d.ts` — Cloudflare `Env` contract (`DB`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`) for standalone typecheck
- `package.json` — subpath exports consumed as `@diemtua/core/*`

## Local Contracts

- DB migrations/config/scripts remain in `apps/web` (`drizzle.config.ts` points here); schema is the source of truth and shared by both Workers.
- Server-only modules (`db/`, `auth.ts`, `server/app.ts`) import `env` from `cloudflare:workers`; never import them from client components.
- Both apps and `apps/backend` must keep identical D1 and Better Auth env binding names (`DB`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, optional `TRUSTED_ORIGINS`). Session cookies are host-scoped per Worker; shared user/session tables live in D1. `auth-factory.ts` (`@diemtua/core/auth/create`) constructs Better Auth without `cloudflare:workers` or TanStack plugins so backend runs it on Workers and Node/SQLite; keep its options aligned with `auth.ts`.
- Validation schemas live in `src/db/validation.ts`; never duplicate or loosen them in app code. User schemas accept an optional email and/or username (at least one required); username-only accounts store `placeholderEmail(username)` internally and hide it through `publicEmail()`, keeping `user.email` non-null for Better Auth.
- Auth supports sign-in by email or username via Better Auth's `username` plugin (`displayUsername: false`); keep server (`createAuth`) and client (`usernameClient`) plugin options aligned.
- Do not use app-local `#/*` imports inside this package; use relative imports so apps can consume source through package exports.
- Never destroy DB data/schema without explicit user approval (see root `AGENTS.md`).

## Work Guidance

- Add shared server behavior once here; mount it in both apps' `/api/app/$` route (already wired).
- Update `src/env.d.ts` when adding required Worker bindings to both apps.
- Validate location IDs against the D1 `location` table server-side; `src/data/locations.ts` is seed data only.

## Verification

- `cd packages/core && pnpm typecheck && pnpm test`
- Root `just check` covers core typecheck/test plus both app builds.

## Child DOX Index

- `src/db/AGENTS.md` — Drizzle schema, validation, migration rules and D1 setup
- `src/server/AGENTS.md` — app API state/actions, auth guards and persistence contracts
