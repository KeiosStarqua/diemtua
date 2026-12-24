# DOX framework

- DOX is highly performant AGENTS.md hierarchy installed here
- Agent must follow DOX instructions across any edits

## Core Contract

- AGENTS.md files are binding work contracts for their subtrees
- Work products, source materials, instructions, records, assets, and durable docs must stay understandable from the nearest applicable AGENTS.md plus every parent AGENTS.md above it

## Read Before Editing

1. Read the root AGENTS.md
2. Identify every file or folder you expect to touch
3. Walk from the repository root to each target path
4. Read every AGENTS.md found along each route
5. If a parent AGENTS.md lists a child AGENTS.md whose scope contains the path, read that child and continue from there
6. Use the nearest AGENTS.md as the local contract and parent docs for repo-wide rules
7. If docs conflict, the closer doc controls local work details, but no child doc may weaken DOX

Do not rely on memory. Re-read the applicable DOX chain in the current session before editing.

## Update After Editing

Every meaningful change requires a DOX pass before the task is done.

Update the closest owning AGENTS.md when a change affects:

- purpose, scope, ownership, or responsibilities
- durable structure, contracts, workflows, or operating rules
- required inputs, outputs, permissions, constraints, side effects, or artifacts
- user preferences about behavior, communication, process, organization, or quality
- AGENTS.md creation, deletion, move, rename, or index contents

Update parent docs when parent-level structure, ownership, workflow, or child index changes. Update child docs when parent changes alter local rules. Remove stale or contradictory text immediately. Small edits that do not change behavior or contracts may leave docs unchanged, but the DOX pass still must happen.

## Hierarchy

- Root AGENTS.md is the DOX rail: project-wide instructions, global preferences, durable workflow rules, and the top-level Child DOX Index
- Child AGENTS.md files own domain-specific instructions and their own Child DOX Index
- Each parent explains what its direct children cover and what stays owned by the parent
- The closer a doc is to the work, the more specific and practical it must be

## Child Doc Shape

- Create a child AGENTS.md when a folder becomes a durable boundary with its own purpose, rules, responsibilities, workflow, materials, or quality standards
- Work Guidance must reflect the current standards of the project or user instructions; if there are no specific standards or instructions yet, leave it empty
- Verification must reflect an existing check; if no verification framework exists yet, leave it empty and update it when one exists

Default section order:
- Purpose
- Ownership
- Local Contracts
- Work Guidance
- Verification
- Child DOX Index

## Style

- Keep docs concise, current, and operational
- Document stable contracts, not diary entries
- Put broad rules in parent docs and concrete details in child docs
- Prefer direct bullets with explicit names
- Do not duplicate rules across many files unless each scope needs a local version
- Delete stale notes instead of explaining history
- Trim obvious statements, repeated rules, misplaced detail, and warnings for risks that no longer exist

## Closeout

1. Re-check changed paths against the DOX chain
2. Update nearest owning docs and any affected parents or children
3. Refresh every affected Child DOX Index
4. Remove stale or contradictory text
5. Run existing verification when relevant
6. Report any docs intentionally left unchanged and why

## User Preferences

When the user requests a durable behavior change, record it here or in the relevant child AGENTS.md

### Architecture Principles

Code follows **Clean Architecture**: dependencies point inward (entities → use cases → adapters → frameworks). Business rules never depend on UI, DB, or framework details.

#### SOLID

- **S**: One reason to change per module
- **O**: Extend behavior with new types, not edits to stable code
- **L**: Subtypes must honor base contracts
- **I**: Small, role-specific interfaces
- **D**: Inner layers depend on abstractions, not concrete frameworks

#### Frontend: feature layer

Organize by feature under `features/<name>/` (components, hooks, api, types). Features may import `shared/`; `shared/` never imports features. Export only the public surface via `index.ts`.
Note: `apps/web/` currently uses `src/routes`, `src/components`, `src/lib`, `src/data`; `apps/admin/` uses `src/routes`, `src/lib`; move toward feature folders when restructuring, without churning stable code for its own sake.

#### Deep modules

Prefer modules with **simple interfaces and substantial hidden complexity**. Avoid shallow pass-through wrappers. Split only when a module hides real complexity — not to hit arbitrary file-size limits.

#### Design patterns

Use GoF patterns when they match a recurring problem — not for decoration. Catalog: https://refactoring.guru/design-patterns/catalog

#### TypeScript: Effect

Only when the codebase uses TypeScript (a `tsconfig.json` or `.ts`/`.tsx` sources); omit this subsection otherwise. Use [Effect](https://effect.website) for TypeScript code: model side effects, errors, and dependencies with `Effect` instead of ad-hoc `Promise`/`try-catch`/singletons. Read [Why Effect](https://effect.website/docs/v4/getting-started/why-effect) for the rationale and follow [Installation](https://effect.website/docs/v4/getting-started/installation) for setup (package, TypeScript config requirements). Follow the Effect v4 docs, not older v3 patterns.

#### UI design: Apple HIG

Design every UI against the [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) and its eight [design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles): Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight. Get people straight to the task, make actions reversible, give clear feedback, explain every permission and data use, keep visuals and interactions consistent, and treat accessibility as a requirement from the start. Before building or reviewing a screen, read the matching [Foundations](https://developer.apple.com/design/human-interface-guidelines/foundations), [Patterns](https://developer.apple.com/design/human-interface-guidelines/patterns), and [Components](https://developer.apple.com/design/human-interface-guidelines/components) pages and follow their best practices. On Apple platforms, also follow each page's platform considerations and prefer system components. On other platforms, do not copy Apple-only conventions that conflict with the host platform. Icons stay on Phosphor (below).

#### UI icons

Use [Phosphor Icons](https://github.com/phosphor-icons/homepage#phosphor-icons) for every icon in the UI. Pick the official package for the stack (React: `@phosphor-icons/react`, Vue: `@phosphor-icons/vue`, web: `@phosphor-icons/web`, or the matching port). Do not mix in another icon set.

### Cloudflare account

All Cloudflare API, CLI, and MCP operations for this repository MUST use the **DiemTua** account:

- Account name: `DiemTua`
- Account ID: `9b8a920ea27540caef2d39378aefd1fb`

Never default to the personal `Tôi Khôi` account (`6f0e8a84fd27c1b729460e099c94db00`) or any other account. Always pass the DiemTua `account_id` explicitly to Cloudflare calls.

Note: the Cloudflare MCP `accounts_list` tool may only show `Tôi Khôi`; `user_memberships_list` show the full set of memberships including DiemTua. Use the DiemTua account ID above regardless.

### Deploy (Cloudflare Workers)

- **Auto-deploy (user preference):** after any verified change under `apps/web/`, `apps/admin/`, `apps/backend/`, or shared `packages/`/`hosting/` that affects the deployed apps, run the relevant deploy automatically without asking (`just deploy` for web, `just deploy-admin` for admin, `just deploy-backend` for backend), then verify the live Workers (`https://diemtua-web.diemtua.workers.dev`, `https://diemtua-admin.diemtua.workers.dev`, `https://diemtua-api.diemtua.workers.dev`) and report the deploy result. Skip auto-deploy only when verification fails or the user explicitly says not to deploy.

The `apps/web/`, `apps/admin/` and `apps/backend/` apps deploy with `cf` (Cloudflare CLI 1.0) + `@cloudflare/vite-plugin` v2:

- Configs: `apps/web/cloudflare.config.ts` (Worker `diemtua-web`), `apps/admin/cloudflare.config.ts` (Worker `diemtua-admin`), `apps/backend/cloudflare.config.ts` (Worker `diemtua-api`); all pin `accountId` to DiemTua, share compatibility date `2026-12-24`. Web/admin use entrypoint `@tanstack/react-start/server-entry` and bind D1 `diemtua-db` as `env.DB`; backend uses entrypoint `src/worker.ts` and the same `env.DB`.
- Deploy: `cd apps/web && pnpm deploy` / `cd apps/admin && pnpm deploy` / `cd apps/backend && pnpm deploy` (runs `cf deploy`, which builds with Vite and uploads to Cloudflare); or root `just deploy` (web), `just deploy-admin`, `just deploy-backend`. Local preview: `pnpm build && pnpm exec vite preview`.
- Account `workers.dev` subdomain: `diemtua` (registered 2026-12-24). Canonical domain URLs via `hosting/diemtua-domain-proxy` (Tôi Khôi): https://diemtua.taquangkhoi.com (web), https://admin.diemtua.taquangkhoi.com (admin), https://api.diemtua.taquangkhoi.com (Hono API; `/docs` Scalar, `/openapi.json`). The `*.workers.dev` URLs remain direct aliases.
- Backend also self-hosts on Node.js + SQLite: `apps/backend/src/node.ts` (`@hono/node-server` + better-sqlite3) runs the shared migrations from `apps/web/migrations` on startup; root `docker-compose.yml` builds `apps/backend/Dockerfile`, exposes `:3002` and persists SQLite in volume `diemtua-data`. Env: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (default `http://localhost:3002`), `CORS_ORIGINS`, `DATABASE_PATH`, `MIGRATIONS_DIR`, `PORT`. API worker `CORS_ORIGINS`/`BETTER_AUTH_URL` are mode-specific in `apps/backend/cloudflare.config.ts` (dev `http://localhost:3002`; prod `BETTER_AUTH_URL=https://api.diemtua.taquangkhoi.com`, trusted origins = web/admin custom domains + workers.dev aliases). Web/admin workers use their custom domains as `BETTER_AUTH_URL` (`https://diemtua.taquangkhoi.com` / `https://admin.diemtua.taquangkhoi.com`) with `TRUSTED_ORIGINS` allowing the workers.dev aliases. Its production `BETTER_AUTH_SECRET` is set like the apps: `cd apps/backend && pnpm exec cf workers secrets update BETTER_AUTH_SECRET --worker diemtua-api --type secret_text --text <secret>`.
- Build output: `<app>/.cloudflare/output/` (gitignored); generated types: `<app>/.cloudflare/types/` (gitignored).
- `workerd` is approved in root `pnpm-workspace.yaml` `allowBuilds` so installs don't fail on ignored build scripts.
- Note: an existing Worker named `web` already exists in the DiemTua account (custom domain `hackrack.taquangkhoi.com`), so the web app uses `diemtua-web` instead to avoid overwriting it.
- `vite preview` takes a lock per project; another preview may already be running on port 3200, so use `--bypass-lock --port <port>` when needed.
- Domain proxy: `hosting/diemtua-domain-proxy` (see its AGENTS.md/README) serves `diemtua.taquangkhoi.com`, `admin.diemtua.taquangkhoi.com` and `api.diemtua.taquangkhoi.com` by forwarding to `diemtua-web`, `diemtua-admin` and `diemtua-api`.
- Dev servers: web on `localhost:3000` (`just dev`), admin on `localhost:3001` (`just dev-admin`), backend on `localhost:3002` (`just dev-backend` for Worker dev, `just dev-backend-node` for Node + SQLite).

### Task runner (`justfile`)

Root `justfile` wraps the app/package workspace commands. Run `just` / `just --list`; key recipes: `just dev` (web :3000), `just dev-admin` (admin :3001), `just dev-backend` (API Worker dev :3002), `just dev-backend-node` (API on Node + SQLite :3002), `just build` (web + admin + backend), `just preview`, `just deploy` (web), `just deploy-admin` (admin), `just deploy-backend` (API), `just typecheck` (core + web + admin + backend), `just test` (core + backend), `just check` (typecheck + test + build), `just routes`, `just install`, and DB recipes `just db-generate`, `just db-migrate-local`, `just db-migrate-remote`, `just db-reset-local`, `just db-query "<sql>"`, `just db-set-admin [email] [password]` (create/promote admin in remote D1; defaults `hello@taquangkhoi.com` / `1234`), `just db-set-password <email> <password>` (remote D1). Admin/password recipes call `scripts/set-admin.mjs`, which writes Better Auth's scrypt hash directly to D1. Wrappers run from `apps/web`. Recipes delegate to workspace scripts; do not duplicate migration logic in the justfile.

### Auth & data (Better Auth + Drizzle ORM + Cloudflare D1)

All app data lives in Cloudflare D1 `diemtua-db` (ID `1e44889c-1b6f-4acb-b6ec-a533e74fbaca`, APAC), bound as `env.DB` in `apps/web/cloudflare.config.ts`, `apps/admin/cloudflare.config.ts` and `apps/backend/cloudflare.config.ts`. **Drizzle ORM** (`drizzle-orm/d1`) is the only query layer; **Better Auth** uses the official Drizzle adapter; **Zod** validates all API inputs. Shared server/auth/data code lives in workspace package `@diemtua/core` (`packages/core`). `apps/backend` is the independent Hono REST/OpenAPI 3.1 API (Worker `diemtua-api`, `/v1/*`, `/api/auth/*`, `/docs`, `/openapi.json`) on the same D1; `createAuth` from `@diemtua/core/auth/create` is runtime-neutral and used by both core's env-bound auth and the backend. Web/admin still call their own in-app `/api/auth` + `/api/app` routes (frontend migration to `apps/backend` pending).

- Versions: `drizzle-orm` 0.45.x, `drizzle-kit` 0.31.x, `zod` 4.x, `vitest` 5.x. Do not swap the driver or add a second ORM.
- DB client: `packages/core/src/db/index.ts` — `drizzle(env.DB, { schema })`, importing `env` from `cloudflare:workers`. Server-only; never import it from client code.
- Schema (source of truth): `packages/core/src/db/schema/`
  - `auth.ts` — Better Auth tables `user`, `session`, `account`, `verification`; keys must stay singular (`user`, not `users`) because the adapter is configured with `usePlural` off. `user.role` is `"parent" | "admin"` (default `"parent"`); `user.username` is nullable unique (Better Auth username plugin, stored lowercase). Use `placeholderEmail()` (`<username>@users.diemtua.invalid`) for username-only accounts so `email` stays non-null; `publicEmail()` hides it in UI/state. Date columns use `integer(..., { mode: "timestamp_ms" })`.
  - `locations.ts` — `location` (map directory: details, coordinates, categories, services, professionals), `savedLocation` (composite PK `userId + locationId`) and `locationVerification` (admin-set status override per location).
  - `reviews.ts` — `review` (pending by default; metrics + computed `overall`; anonymous author label).
  - `submissions.ts` — `contribution` (categories JSON, pending/approved/rejected) and `report` (anonymous allowed, `userId` nullable).
  - `articles.ts` — `article` knowledge library content (`slug` PK, kind/category, author/reviewer, dates, references and sections JSON), written by admins and read publicly via `/api/app/state`.
  - `index.ts` re-exports all schema modules for Drizzle relational/config use.
- Validation: `packages/core/src/db/validation.ts` (Zod schemas for every mutation; user create/update accept email or username and require at least one, usernames 3–30 `[a-z0-9_.]`). Keep validation here, not in React components.
- Better Auth server: `packages/core/src/lib/auth.ts` — `database: drizzleAdapter(db, { provider: "sqlite", schema })`; `emailAndPassword` enabled; `createAuth` (`auth-factory.ts`) registers the Better Auth `username` plugin (`displayUsername: false`) so accounts sign in with either email or username (`signInWithIdentifier` in `auth-client.ts` picks the endpoint by `@`). `user.additionalFields.role` is `input: false` so signups always create `"parent"` (passing `role: "admin"` in signup is ignored — verified). `tanstackStartCookies()` must remain the last plugin. Client: `packages/core/src/lib/auth-client.ts`. Auth routes: `apps/web/src/routes/api/auth/$.ts` and `apps/admin/src/routes/api/auth/$.ts`.
- Admin role: use `just db-set-admin [email] [password]` to create/promote an admin and set its password in remote D1 (defaults `hello@taquangkhoi.com` / `1234`); `just db-set-password <email> <password>` changes an existing account's password without changing its role. Both call `scripts/set-admin.mjs` and bypass Better Auth's 8-char minimum password rule at signup, so change the default password. Manual SQL remains possible for local SQLite (miniflare file or `pnpm db:reset:local` then promote). Never let clients set `role` directly; admin user CRUD lives in `packages/core/src/server/app.ts` behind `requireAdmin`.
- App API: `packages/core/src/server/app.ts`, mounted at `/api/app/$` in both `apps/web/src/routes/api/app/$.ts` and `apps/admin/src/routes/api/app/$.ts`.
  - `GET /api/app/state` returns the signed-in user's visible state (`user`, `locations`, `savedIds`, `reviews` = published + own, `myReviews`, `contributions`, `reports`, `verificationOverrides`, `articles`). Guests get locations, published reviews, overrides and all articles.
  - `POST /api/app/{saved,reviews,contributions,contributions/moderate,reports,verifications,locations/save,locations/delete,articles/save,articles/delete,users/role,users/create,users/update,users/delete}`. Session via `auth.api.getSession({ headers: request.headers })`; mutations require login; `contributions/moderate`, `verifications`, `locations/save|delete`, `articles/*` and all `users/*` mutations require `role === "admin"` server-side; reports are public. `reports` and contributions are only returned to admins (contributions: own for parents). User CRUD (`users/create`, `users/update`, `users/delete`) uses Better Auth credential accounts, validates names/optional email-or-username/passwords via Zod, stores a placeholder email for username-only accounts (never exposed; `ManagedUser`/`AppUser` include `username`), blocks self-demotion/self-delete, revokes sessions on password reset, and cascades deleted users' reviews/contributions/saved locations.
  - Web client store: `apps/web/src/lib/store.tsx` loads state on mount and calls the API for every mutation; nothing is persisted in `localStorage` anymore. Types live in `packages/core/src/lib/app-types.ts`. `apps/web/src/routes/account.tsx` uses `authClient` (`signUp.email`, `signInWithIdentifier`, `signOut`) and refreshes state after auth actions; admin tools were moved out of web account into `apps/admin`.
  - Admin app: `apps/admin/src/lib/api.ts` calls the same `/api/app/*` API; `apps/admin/src/routes/_admin.tsx` is the auth/role-gated shell and `_admin.{index,moderation,knowledge,locations,verification,reports,users,account}.tsx` are the overview and feature pages. `/users` supports full user CRUD (create with username-only or email, edit name/username/email/role/password, password auto-generate button, delete) plus quick role toggles; `/knowledge` lists and edits knowledge articles (slug, kind, category, dates, references, sections) and deletes them with confirmation; `/locations` adds, edits and deletes map locations. Only `user.role === "admin"` can use admin actions (server-enforced); parent sign-in shows a forbidden screen.
  - Static content: map locations live in D1 `location`, seeded from `packages/core/src/data/locations.ts` (`0004_seed_locations.sql` demo rows removed by `0007_remove_seed_locations.sql`, `0006_seed_real_locations.sql` 12 real providers: 9 approved as `verified`, 3 pending review as `unverified`) and managed by admins (`locations/save`, `locations/delete`); knowledge articles live in D1 `article` table (Zod-validated in `packages/core/src/db/validation.ts`, shared types/constants in `packages/core/src/lib/knowledge.ts`). Location IDs in DB rows are validated against the `location` table server-side.
- **Never destroy DB data without explicit user approval:** no `DELETE`/`DROP`/`TRUNCATE`/bulk `UPDATE`, no `drizzle-kit drop|push|migrate`, and no destructive generated migration (review SQL first) unless the user asked for it. `just db-query` is read-only unless the user explicitly requests a write; `db:reset:local` is local-only. Never reset or recreate remote D1 `diemtua-db`. Project `opencode.json` hard-denies destructive drizzle and reset/query shell commands for agents; do not loosen those rules.
- Migrations (safe workflow — do not bypass):
  - History is Drizzle migrations in `apps/web/migrations/` + `meta/`: `0000_init.sql` baseline (generated 2026-12-24 from `packages/core/src/db/schema`), `0001_bouncy_kree.sql` adds the `article` table, `0002_seed_articles.sql` (custom migration via `drizzle-kit generate --custom`) seeds the original 5 knowledge articles, `0003_massive_xorn.sql` adds the `location` table, `0004_seed_locations.sql` (custom migration) seeds the original 8 map locations from `packages/core/src/data/locations.ts`, `0005_rare_hiroim.sql` adds nullable unique `user.username` for username sign-in, and `0006_seed_real_locations.sql` (custom migration) seeds 12 real provider locations from the same file (3 marked `unverified` pending review); `0007_remove_seed_locations.sql` deletes the 8 demo locations and any dependent rows (approved 2026-12-24). Never edit an applied migration; change schema files and generate a new one.
  - Scripts (`cd apps/web`): `pnpm db:generate` (drizzle-kit generate; review SQL before applying), `pnpm db:migrate:local`, `pnpm db:migrate:remote`, `pnpm db:reset:local` (wipes `apps/web/.cloudflare/state` then reapplies all local migrations), `pnpm db:query` (`cf d1 query <db-id>`; remote only).
  - **Never run `drizzle-kit push`** (especially against D1/production) and never use `cf d1 migrations create` for Drizzle-managed migrations.
  - `cf d1 query --local` is **not implemented** by the local explorer (returns 404); to inspect local D1 use the SQLite file under `apps/web/.cloudflare/state/v3/d1/miniflare-D1DatabaseObject/` (e.g. `sqlite3 <file> ".tables"`), or the dev server local explorer. `pnpm db:query --sql ...` is for remote read queries.
  - D1 applier records filenames relative to `apps/web/migrations`; new flat SQL files from `drizzle-kit generate` apply in order. If applying to production, review generated SQL and confirm pending list first.
- Local dev / secrets: `apps/web/.dev.vars` and `apps/admin/.dev.vars` (gitignored) hold local `BETTER_AUTH_SECRET`; production secrets are set on Workers `diemtua-web` and `diemtua-admin` (`cf workers secrets update BETTER_AUTH_SECRET --worker <worker> --type secret_text --text <secret>`). `BETTER_AUTH_URL` is `http://localhost:3000` / `http://localhost:3001` in dev and the respective `workers.dev` URL otherwise. Session cookies are host-scoped, so admins sign in separately on the admin app. Local D1 state is per-app: apply migrations once for admin local dev with `cd apps/admin && pnpm db:migrate:local` (uses `apps/web/migrations`).
- Verification:
  - `cd packages/core && pnpm typecheck && pnpm test`; after adding/renaming a route file run `pnpm generate-routes` in the affected app (otherwise `tsc` fails on `createFileRoute` path typing), then `pnpm typecheck` and `pnpm build` (or root `just check`).
  - `pnpm test` uses `packages/core/vitest.config.ts` (plain Node env, no Vite/Cloudflare plugins). Do not remove it: loading `vite.config.ts`'s Cloudflare plugin in Vitest crashes with `ReferenceError: module is not defined` (`vite-plugin-cloudflare:dev`).
  - Local web smoke (dev server on :3000): `GET /api/app/state`; `POST /api/auth/sign-up/email` then state with cookie; POST saved/review/contribution/report; promote user to admin via local SQLite and verify admin actions; unauthenticated mutations return 401 and parent admin actions 403.
  - Local admin smoke (dev server on :3001): admin sign-in returns admin state; moderate contribution and set verification; create/edit/delete users and confirm self-demotion/self-delete are rejected; create/edit/delete a knowledge article and confirm it appears/disappears from `GET /api/app/state`; anonymous GET state works without secrets, admin mutations return 401; parent account signs in but sees forbidden screen and gets 403 on admin actions.
  - Live smoke after deploy: `GET https://diemtua.taquangkhoi.com/api/app/state`, `GET https://admin.diemtua.taquangkhoi.com/api/app/state` and `GET https://api.diemtua.taquangkhoi.com/health` (workers.dev aliases keep working); production sign-up on web sets `__Secure-better-auth.session_token`; admin sign-in sets its own session cookie; Better Auth origin check must not return `403 INVALID_ORIGIN` for custom domains; delete smoke-test users afterwards.
- No login required to view map, read knowledge, read reviews, or report incorrect info (see `apps/web/AGENTS.md`).
- Known remaining work: no UI/endpoint yet to moderate pending reviews into `published` in web/admin legacy API (they stay pending and are visible only to their author; `apps/backend` admin API `POST /v1/admin/reviews/{id}/approve` can publish them); web/admin and auth are not yet migrated to `apps/backend` (which has no `packages/api-client` yet); business data previously in browser `localStorage` is not migrated per-user; backend claims/audit-logs/provider-replies/R2 not built.

### Project skills

- Installed `Leonxlnx/taste-skill` project-level via `npx -y skills@latest add Leonxlnx/taste-skill -p -y` → `.agents/skills/{taste-copywriting,design-taste-frontend}` + `skills-lock.json` (commit `13efc5c`). `design-taste-frontend` ships ~112 MB of assets.
- Caveat: skills.sh security audit rated `design-taste-frontend` **Critical** (external downloads, command execution, indirect prompt injection; `library/sites.json` flagged malicious by one scanner, Snyk Medium on both skills). No blacklisted URLs or site text were found in the installed files, but review before invoking its scripts.
- Installed `pbakaus/impeccable` v4.13.20 project-level with `npx -y impeccable install --providers=opencode --scope=project --yes` → `.opencode/skills/impeccable/` (63 files, ~2.3 MB) and `.opencode/commands/impeccable.md`.
- Also updated the existing user-level copy in `~/.config/opencode` (was v4.9.0) with `npx -y impeccable update --user --providers=opencode --yes`.
- Update later with `npx -y impeccable update --providers=opencode --scope=project --yes`; usage is `/impeccable init` then `/impeccable critique <target>` in a fresh OpenCode session.
- `impeccable doctor` reports missing `PRODUCT.md` / `DESIGN.md` in `packages/design-tokens`, `packages/ui`, `apps/web`, `apps/admin` — expected until `/impeccable init` is run per workspace. No browser hook support for OpenCode.

## Child DOX Index

- `apps/web/AGENTS.md` — web app: product rules, design system, layout, trust/safety, routes and current implementation status (includes `apps/web/README.md` as the design doc)
- `apps/admin/AGENTS.md` — admin app: separate TanStack Start Worker (`diemtua-admin`) for moderation, verification, reports and user role management
- `apps/backend/AGENTS.md` — Hono OpenAPI backend (Worker `diemtua-api` + Node/SQLite self-host): routes, auth, runtime neutrality, Docker Compose
- `packages/AGENTS.md` — shared workspace packages (design tokens, UI, core)
- `packages/core/AGENTS.md` — shared Drizzle schema/validation, Better Auth, app API state/actions, static locations; links child docs
- `packages/core/src/db/AGENTS.md` — Drizzle schema, validation, migration rules and D1 setup
- `packages/core/src/server/AGENTS.md` — app API state/actions, auth guards and persistence contracts
- `hosting/AGENTS.md` — Cloudflare Workers hosting helpers and domain proxy
