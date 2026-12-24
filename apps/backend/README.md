# apps/backend

Diem Tua API — independent Hono backend (Worker `diemtua-api`) that exposes the shared D1 data and Better Auth identity over REST + OpenAPI 3.1, and also runs on Node.js + SQLite for self-hosting.

## Commands

```sh
pnpm install                      # from repo root
cd apps/backend && pnpm dev       # Cloudflare Worker dev on :3002 (needs .dev.vars)
cd apps/backend && pnpm dev:node  # Node + SQLite dev on :3002 (creates ./data/diemtua.db)
cd apps/backend && pnpm test
cd apps/backend && pnpm typecheck
cd apps/backend && pnpm deploy    # or root `just deploy-backend`
```

First local Worker dev needs `apps/backend/.dev.vars` (copy `.dev.vars.example`). Production secret was set on first deploy via `--secrets-file` (see root `AGENTS.md`); later deploys reuse it. Custom domains: `https://api.diemtua.taquangkhoi.com` via `hosting/diemtua-domain-proxy`, alias `https://diemtua-api.diemtua.workers.dev`.

## Endpoints

Interactive docs: `/docs` (Scalar). Spec: `/openapi.json` (OpenAPI 3.1). Health: `/health`.

| Group | Method & path | Auth |
| --- | --- | --- |
| System | `GET /`, `GET /health` | public |
| Auth | `/api/auth/*` (Better Auth: email/password sessions) | public |
| Public | `GET /v1/locations` (`category`, `verification`, `q`, `limit`, `cursor`) | public |
| Public | `GET /v1/locations/{id}` | public |
| Public | `GET /v1/locations/{id}/reviews` (published only) | public |
| Public | `POST /v1/reports` | public (user id attached if signed in) |
| Account | `GET /v1/me`, `POST /v1/reviews`, `POST /v1/submissions` | session cookie |
| Admin | `GET /v1/admin/submissions?status=`, `PATCH /v1/admin/submissions/{id}` | admin session |
| Admin | `GET /v1/admin/reviews?status=`, `POST /v1/admin/reviews/{id}/approve` | admin session |
| Admin | `GET /v1/admin/reports`, `PUT /v1/admin/locations/{id}/verification` | admin session |

Responses use `{ "data": ... }`, lists add `next_cursor`, errors are `{ "error": "...", "issues"?: [...] }` with Vietnamese messages (matches existing validation schemas). Location IDs refer to rows in the D1 `location` table. Locations, reviews, submissions and reports are stored in the shared D1 `diemtua-db` tables; published reviews and verification overrides are read back by the public endpoints.

Not implemented yet (no schema/data model): organization claims, audit logs, provider replies, pagination on admin lists, OAuth. Also `apps/web` and `apps/admin` still use their in-app `/api/auth` + `/api/app` routes backed by `@diemtua/core`; migrating them to this API is the next step (`packages/api-client` not created yet).

## Environment

| Variable | Worker (`cloudflare.config.ts`) | Node / Docker |
| --- | --- | --- |
| `DB` | D1 binding `diemtua-db` | replaced by `DATABASE_PATH` SQLite file |
| `BETTER_AUTH_SECRET` | secret binding | required env |
| `BETTER_AUTH_URL` | `http://localhost:3002` dev / `https://api.diemtua.taquangkhoi.com` prod | env, default `http://localhost:3002` |
| `CORS_ORIGINS` | comma-separated trusted origins per mode (prod: `diemtua.taquangkhoi.com`, `admin.diemtua.taquangkhoi.com`, web/admin workers.dev) | env, default `http://localhost:3000,http://localhost:3001` |
| `DATABASE_PATH` | — | default `./data/diemtua.db` (`:memory:` supported) |
| `MIGRATIONS_DIR` | — | default `../web/migrations` |
| `PORT` | — | default `3002` |

Better Auth sets a host-scoped session cookie on the API origin. Cross-origin browser clients must send `credentials: "include"` and come from an allowed CORS/trusted origin. For production subdomains (`*.diemtua.workers.dev` / `api.diemtua.vn`), enable Better Auth cross-subdomain cookies before switching frontends to the API origin.

## Self-hosting (Docker Compose)

Migrations live in `apps/web/migrations` (Drizzle baseline shared with D1). The Node entry applies them on startup.

```sh
BETTER_AUTH_SECRET=$(openssl rand -hex 32) docker compose up --build
curl http://localhost:3002/health
curl http://localhost:3002/v1/locations?limit=2
```

Open `http://localhost:3002/docs`. SQLite data persists in the `diemtua-data` volume. Only the database and local secret need backing up; there is no R2/S3 usage yet.

## Verification

- `cd apps/backend && pnpm typecheck && pnpm test` (tests run the Hono app on in-memory SQLite with the real migrations: public filters, 401/403 guards, review approve, submission moderation, verification override)
- Node smoke: start `pnpm dev:node`, check `/health`, `/openapi.json`, `/docs`, `/v1/locations`.
- Worker deploy: `just deploy-backend`, then check live `/health`, `/openapi.json`, `/v1/locations` on `https://api.diemtua.taquangkhoi.com` and the workers.dev alias.
