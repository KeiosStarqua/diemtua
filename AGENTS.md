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
Note: `web/` currently uses `src/routes`, `src/components`, `src/lib`, `src/data`, `src/db`; move toward feature folders when restructuring, without churning stable code for its own sake.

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

- **Auto-deploy (user preference):** after any verified change under `web/` (or `packages/`/`hosting/` that affects the deployed app), run `just deploy` automatically without asking, then verify the live Worker (`https://diemtua-web.diemtua.workers.dev`) and report the deploy result. Skip auto-deploy only when verification fails or the user explicitly says not to deploy.

The `web/` TanStack Start app deploys with `cf` (Cloudflare CLI 1.0) + `@cloudflare/vite-plugin` v2:

- Config: `web/cloudflare.config.ts` (Worker `diemtua-web`, `accountId` pinned to DiemTua, entrypoint `@tanstack/react-start/server-entry`, compatibility date `2026-12-24`).
- Deploy: `cd web && pnpm deploy` (runs `cf deploy`, which builds with Vite and uploads to Cloudflare). Local preview: `pnpm build && pnpm exec vite preview`.
- Account `workers.dev` subdomain: `diemtua` (registered 2026-12-24). Live URL: https://diemtua-web.diemtua.workers.dev
- Build output: `web/.cloudflare/output/` (gitignored); generated types: `web/.cloudflare/types/` (gitignored).
- `workerd` is approved in root `pnpm-workspace.yaml` `allowBuilds` so installs don't fail on ignored build scripts.
- Note: an existing Worker named `web` already exists in the DiemTua account (custom domain `hackrack.taquangkhoi.com`), so this app uses `diemtua-web` instead to avoid overwriting it.
- `vite preview` takes a lock per project; another preview may already be running on port 3200, so use `--bypass-lock --port <port>` when needed.
- Domain proxy: `hosting/diemtua-domain-proxy` (see its AGENTS.md/README) serves `https://diemtua.taquangkhoi.com` by forwarding to `diemtua-web`.

### Task runner (`justfile`)

Root `justfile` wraps the web workspace commands. Run `just` / `just --list`; key recipes: `just dev`, `just build`, `just preview`, `just deploy`, `just typecheck`, `just test`, `just check` (typecheck + test + build), `just routes`, `just install`, and DB recipes `just db-generate`, `just db-migrate-local`, `just db-migrate-remote`, `just db-reset-local`, `just db-query "<sql>"` (remote). Recipes delegate to the same `web/` pnpm scripts documented below; do not duplicate migration logic in the justfile.

### Auth & data (Better Auth + Drizzle ORM + Cloudflare D1)

All app data lives in Cloudflare D1 `diemtua-db` (ID `1e44889c-1b6f-4acb-b6ec-a533e74fbaca`, APAC), bound as `env.DB` in `web/cloudflare.config.ts`. **Drizzle ORM** (`drizzle-orm/d1`) is the only query layer; **Better Auth** uses the official Drizzle adapter; **Zod** validates all API inputs.

- Versions: `drizzle-orm` 0.45.x, `drizzle-kit` 0.31.x, `zod` 4.x, `vitest` 5.x. Do not swap the driver or add a second ORM.
- DB client: `web/src/db/index.ts` — `drizzle(env.DB, { schema })`, importing `env` from `cloudflare:workers`. Server-only; never import it from client code.
- Schema (source of truth): `web/src/db/schema/`
  - `auth.ts` — Better Auth tables `user`, `session`, `account`, `verification`; keys must stay singular (`user`, not `users`) because the adapter is configured with `usePlural` off. `user.role` is `"parent" | "admin"` (default `"parent"`). Date columns use `integer(..., { mode: "timestamp_ms" })`.
  - `locations.ts` — `savedLocation` (composite PK `userId + locationId`) and `locationVerification` (admin-set status override per location).
  - `reviews.ts` — `review` (pending by default; metrics + computed `overall`; anonymous author label).
  - `submissions.ts` — `contribution` (categories JSON, pending/approved/rejected) and `report` (anonymous allowed, `userId` nullable).
  - `index.ts` re-exports all schema modules for Drizzle relational/config use.
- Validation: `web/src/db/validation.ts` (Zod schemas for every mutation). Keep validation here, not in React components.
- Better Auth server: `web/src/lib/auth.ts` — `database: drizzleAdapter(db, { provider: "sqlite", schema })`; `emailAndPassword` enabled; `user.additionalFields.role` is `input: false` so signups always create `"parent"` (passing `role: "admin"` in signup is ignored — verified). `tanstackStartCookies()` must remain the last plugin. Client: `web/src/lib/auth-client.ts`. Auth route: `web/src/routes/api/auth/$.ts`.
- Admin role: promote an existing user explicitly with SQL, e.g. `cd web && pnpm exec cf d1 query 1e44889c-1b6f-4acb-b6ec-a533e74fbaca --sql "UPDATE user SET role='admin' WHERE email='you@example.com'"` (local: sqlite3 against the miniflare D1 SQLite file, or use `pnpm db:reset:local` then promote). Never let clients set `role`.
- App API: `web/src/routes/api/app/$.ts` → `web/src/server/app.ts`.
  - `GET /api/app/state` returns the signed-in user's visible state (`user`, `savedIds`, `reviews` = published + own, `myReviews`, `contributions`, `reports`, `verificationOverrides`). Guests get published reviews + overrides only.
  - `POST /api/app/{saved,reviews,contributions,contributions/moderate,reports,verifications}`. Session via `auth.api.getSession({ headers: request.headers })`; mutations require login; `contributions/moderate` and `verifications` require `role === "admin"` server-side; reports are public. `reports` and contributions are only returned to admins (contributions: own for parents).
  - Client store: `web/src/lib/store.tsx` loads state on mount and calls the API for every mutation; nothing is persisted in `localStorage` anymore. Types live in `web/src/lib/app-types.ts`. `account.tsx` uses `authClient` (`signUp.email`, `signIn.email`, `signOut`) and refreshes state after auth actions.
  - Static directory/knowledge content remains in `web/src/data/locations.ts` and `knowledge.ts`; it is not in D1. Location IDs in DB rows refer to those static IDs and are validated against `LOCATIONS` server-side.
- **Never destroy DB data without explicit user approval:** no `DELETE`/`DROP`/`TRUNCATE`/bulk `UPDATE`, no `drizzle-kit drop|push|migrate`, and no destructive generated migration (review SQL first) unless the user asked for it. `just db-query` is read-only unless the user explicitly requests a write; `db:reset:local` is local-only. Never reset or recreate remote D1 `diemtua-db`. Project `opencode.json` hard-denies destructive drizzle and reset/query shell commands for agents; do not loosen those rules.
- Migrations (safe workflow — do not bypass):
  - History is a single clean Drizzle baseline `web/migrations/0000_init.sql` + `web/migrations/meta/` (generated 2026-12-24 from `web/src/db/schema`). The older `0001_better_auth.sql` was replaced after resetting local + remote schemas while auth tables were empty; remote `d1_migrations` records `0000_init.sql`. Never edit an applied migration; change schema files and generate a new one.
  - Scripts (`cd web`): `pnpm db:generate` (drizzle-kit generate; review SQL before applying), `pnpm db:migrate:local`, `pnpm db:migrate:remote`, `pnpm db:reset:local` (wipes `web/.cloudflare/state` then reapplies all local migrations), `pnpm db:query` (`cf d1 query <db-id>`; remote only).
  - **Never run `drizzle-kit push`** (especially against D1/production) and never use `cf d1 migrations create` for Drizzle-managed migrations.
  - `cf d1 query --local` is **not implemented** by the local explorer (returns 404); to inspect local D1 use the SQLite file under `web/.cloudflare/state/v3/d1/miniflare-D1DatabaseObject/` (e.g. `sqlite3 <file> ".tables"`), or the dev server local explorer. `pnpm db:query --sql ...` is for remote read queries.
  - D1 applier records filenames relative to `web/migrations`; new flat SQL files from `drizzle-kit generate` apply in order. If applying to production, review generated SQL and confirm pending list first.
- Local dev / secrets: `web/.dev.vars` (gitignored) holds local `BETTER_AUTH_SECRET`; production secret is set on Worker `diemtua-web` (`cf workers secrets update BETTER_AUTH_SECRET --worker diemtua-web --type secret_text --text <secret>`). `BETTER_AUTH_URL` is `http://localhost:3000` in dev and `https://diemtua-web.diemtua.workers.dev` otherwise.
- Verification (run before finishing DB work):
  - `cd web && pnpm generate-routes` after adding/renaming a route file (otherwise `tsc` fails on `createFileRoute` path typing), then `pnpm typecheck`, `pnpm test`, `pnpm build`.
  - `pnpm test` uses `web/vitest.config.ts` (plain Node env, no Vite/Cloudflare plugins). Do not remove it: loading `vite.config.ts`'s Cloudflare plugin in Vitest crashes with `ReferenceError: module is not defined` (`vite-plugin-cloudflare:dev`).
  - Local smoke (dev server on :3000): `GET /api/app/state`; `POST /api/auth/sign-up/email` then state with cookie; POST saved/review/contribution/report; promote user to admin via local SQLite and verify moderation/verification; unauthenticated mutations return 401 and parent admin actions 403.
  - Live smoke after deploy: `GET https://diemtua-web.diemtua.workers.dev/api/app/state`; production sign-up sets `__Secure-better-auth.session_token`; delete smoke-test users afterwards.
- No login required to view map, read knowledge, read reviews, or report incorrect info (see `web/AGENTS.md`).
- Known remaining work: no UI/endpoint yet to moderate pending reviews into `published` (existing parity — new reviews stay pending and are visible only to their author until that is added); business data previously in browser `localStorage` is not migrated per-user.

### Project skills

- Installed `Leonxlnx/taste-skill` project-level via `npx -y skills@latest add Leonxlnx/taste-skill -p -y` → `.agents/skills/{taste-copywriting,design-taste-frontend}` + `skills-lock.json` (commit `13efc5c`). `design-taste-frontend` ships ~112 MB of assets.
- Caveat: skills.sh security audit rated `design-taste-frontend` **Critical** (external downloads, command execution, indirect prompt injection; `library/sites.json` flagged malicious by one scanner, Snyk Medium on both skills). No blacklisted URLs or site text were found in the installed files, but review before invoking its scripts.
- Installed `pbakaus/impeccable` v4.13.20 project-level with `npx -y impeccable install --providers=opencode --scope=project --yes` → `.opencode/skills/impeccable/` (63 files, ~2.3 MB) and `.opencode/commands/impeccable.md`.
- Also updated the existing user-level copy in `~/.config/opencode` (was v4.9.0) with `npx -y impeccable update --user --providers=opencode --yes`.
- Update later with `npx -y impeccable update --providers=opencode --scope=project --yes`; usage is `/impeccable init` then `/impeccable critique <target>` in a fresh OpenCode session.
- `impeccable doctor` reports missing `PRODUCT.md` / `DESIGN.md` in `packages/design-tokens`, `packages/ui`, `web` — expected until `/impeccable init` is run per workspace. No browser hook support for OpenCode.

## Child DOX Index

- `web/AGENTS.md` — web app: product rules, design system, layout, trust/safety, routes and current implementation status (includes `web/README.md` as the design doc)
- `web/src/db/AGENTS.md` — Drizzle schema, validation, migration rules and D1 setup
- `web/src/server/AGENTS.md` — app API state/actions, auth guards and persistence contracts
- `packages/AGENTS.md` — shared workspace packages (design tokens, UI)
- `hosting/AGENTS.md` — Cloudflare Workers hosting helpers and domain proxy
