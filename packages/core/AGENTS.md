# core

## Purpose

`@diemtua/core`: shared server/auth/data layer for both `apps/web` and `apps/admin` — Drizzle D1 schema and client, Zod validation, Better Auth config/client, app API state/actions, static location data and pure domain types/helpers.

## Ownership

- `src/db/` — Drizzle schema (`schema/`), DB client (`index.ts`), Zod mutation validation (`validation.ts`, tests)
- `src/lib/` — Better Auth server (`auth.ts`), auth client (`auth-client.ts`), app types (`app-types.ts`), categories/verification metadata (`categories.ts`), pure geo/date helpers (`geo.ts`)
- `src/server/` — app API `getAppState` and `handleAppAction` mounted by both apps at `/api/app/$`
- `src/data/locations.ts` — static location directory (web knowledge articles stay in `apps/web/src/data/knowledge.ts`)
- `src/env.d.ts` — Cloudflare `Env` contract (`DB`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`) for standalone typecheck
- `package.json` — subpath exports consumed as `@diemtua/core/*`

## Local Contracts

- DB migrations/config/scripts remain in `apps/web` (`drizzle.config.ts` points here); schema is the source of truth and shared by both Workers.
- Server-only modules (`db/`, `auth.ts`, `server/app.ts`) import `env` from `cloudflare:workers`; never import them from client components.
- Both apps must keep identical D1 and Better Auth env binding names (`DB`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`). Session cookies are host-scoped per Worker; shared user/session tables live in D1.
- Validation schemas live in `src/db/validation.ts`; never duplicate or loosen them in app code.
- Do not use app-local `#/*` imports inside this package; use relative imports so apps can consume source through package exports.
- Never destroy DB data/schema without explicit user approval (see root `AGENTS.md`).

## Work Guidance

- Add shared server behavior once here; mount it in both apps' `/api/app/$` route (already wired).
- Update `src/env.d.ts` when adding required Worker bindings to both apps.
- Keep static location IDs aligned with DB rows; validate against `LOCATIONS` server-side.

## Verification

- `cd packages/core && pnpm typecheck && pnpm test`
- Root `just check` covers core typecheck/test plus both app builds.

## Child DOX Index

- `src/db/AGENTS.md` — Drizzle schema, validation, migration rules and D1 setup
- `src/server/AGENTS.md` — app API state/actions, auth guards and persistence contracts
