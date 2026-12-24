# backend

## Purpose

Independent Hono API for Diem Tua (Worker `diemtua-api`, package `backend`). Exposes the shared D1 data and Better Auth identity over REST + OpenAPI 3.1 (`/v1`, `/api/auth/*`, `/docs`, `/openapi.json`) and also runs self-hosted on Node.js + SQLite (`src/node.ts`, Docker Compose). Lives alongside `apps/web` and `apps/admin`, which still use their own in-app `/api/*` routes until the frontend migration lands.

## Ownership

- `src/app.ts` — Hono OpenAPI app factory: CORS, session middleware, `/v1` routes, Better Auth mount at `/api/auth/*`, Scalar docs. Takes a `Runtime` (`db`, `auth`, `trustedOrigins`).
- `src/schemas.ts` — Zod OpenAPI schemas for responses, path/query params, request bodies (request bodies reuse `packages/core/src/db/validation.ts` schemas).
- `src/runtime.ts` — shared `Db`/`Auth`/`Runtime` types and `parseOrigins`.
- `src/worker.ts` — Cloudflare Worker entry; lazily builds db/auth/app per `env` from `DB`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGINS`.
- `src/node.ts` — Node/self-host entry (`@hono/node-server` + better-sqlite3); runs migrations on startup.
- `src/app.test.ts` — Vitest end-to-end API tests on in-memory SQLite with the real Drizzle migrations.
- `cloudflare.config.ts` — Worker `diemtua-api` (DiemTua account), D1 `diemtua-db`, secrets, mode-specific URLs/origins.
- `Dockerfile` here + root `docker-compose.yml` — self-host runtime.
- `vitest.config.ts` — plain Node Vitest config; do not delete (loading Vite's Cloudflare plugin in Vitest fails with `require is not defined`).

## Local Contracts

- Auth uses `createAuth` from `@diemtua/core/auth/create` (no TanStack cookie plugin); Better Auth mounts at `/api/auth/*` via `runtime.auth.handler(c.req.raw)`.
- Session/role come from `auth.api.getSession`; admin routes call `requireAdmin` server-side. Never trust client role/identity/timestamps/authors/status.
- Validation reuses `@diemtua/core/db/validation` schemas; schema/table definitions come from `@diemtua/core/db/schema` (do not duplicate). New validation fields belong in core.
- Public location data is static `@diemtua/core/data/locations`; dynamic verification overrides come from `locationVerification`; public reviews only return `status = "published"`. Hidden/internal fields (`reviews` array from static data, user id on reviews) must not leak.
- Responses: `{ data }` for single/mutation, `{ data, next_cursor }` for lists, `{ error, issues? }` for errors. Keep Vietnamese error messages consistent with core.
- Cross-origin: explicit CORS origin from `CORS_ORIGINS` with `credentials: true`; same origins go to Better Auth `trustedOrigins`. No wildcard with credentials.
- Runtime neutrality: `src/app.ts` and `src/schemas.ts` must not import `cloudflare:workers` or Node-only modules; only `worker.ts` / `node.ts` are runtime-specific. DB updates must not rely on D1-only `meta.changes` (better-sqlite3 differs).
- Never destroy D1 data/schema; migrations remain in `apps/web/migrations` (reviewed via existing workflow). Node self-host applies the same migrations on startup.

## Work Guidance

- Add an endpoint as a `createRoute` with schemas in `schemas.ts`; reuse core validation schemas for bodies. Update the test in `app.test.ts`.
- Worker dev: copy `.dev.vars.example` to `.dev.vars` (gitignored) with a long `BETTER_AUTH_SECRET`; `pnpm dev` serves `http://localhost:3002`. Node dev: `pnpm dev:node` (SQLite at `./data/diemtua.db`).
- Deploy: `cd apps/backend && pnpm deploy` or root `just deploy-backend`; set `BETTER_AUTH_SECRET` secret once on Worker `diemtua-api` (`cf workers secrets update ...`). Smoke-check `https://api.diemtua.taquangkhoi.com/health`, `/openapi.json`, `/v1/locations` (workers.dev alias remains).
- Better Auth cookie is host-scoped on the API origin; when migrating web/admin to call this API cross-origin, enable cross-subdomain cookies or proxy `/api/*` through each frontend (see README).
- Not yet built: frontend migration (`apps/web`, `apps/admin` still call their own `/api/app` + `/api/auth`), shared API client package, claims/audit logs/provider replies/R2.

## Verification

- `cd apps/backend && pnpm typecheck && pnpm test`
- `cd apps/backend && pnpm build` (Worker bundle via Vite + Cloudflare plugin)
- Node smoke: `pnpm dev:node`, then `curl http://localhost:3002/health`, `/openapi.json`, `/docs`, `/v1/locations?limit=2`.
- Docker: `BETTER_AUTH_SECRET=... docker compose up --build` from repo root, then the same smoke checks (volume `diemtua-data`).

## Child DOX Index

No child AGENTS.md files; this doc owns everything under `apps/backend/`.
