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

The `web/` TanStack Start app deploys with `cf` (Cloudflare CLI 1.0) + `@cloudflare/vite-plugin` v2:

- Config: `web/cloudflare.config.ts` (Worker `diemtua-web`, `accountId` pinned to DiemTua, entrypoint `@tanstack/react-start/server-entry`, compatibility date `2026-12-24`).
- Deploy: `cd web && pnpm deploy` (runs `cf deploy`, which builds with Vite and uploads to Cloudflare). Local preview: `pnpm build && pnpm exec vite preview`.
- Account `workers.dev` subdomain: `diemtua` (registered 2026-12-24). Live URL: https://diemtua-web.diemtua.workers.dev
- Build output: `web/.cloudflare/output/` (gitignored); generated types: `web/.cloudflare/types/` (gitignored).
- `workerd` is approved in root `pnpm-workspace.yaml` `allowBuilds` so installs don't fail on ignored build scripts.
- Note: an existing Worker named `web` already exists in the DiemTua account (custom domain `hackrack.taquangkhoi.com`), so this app uses `diemtua-web` instead to avoid overwriting it.
- `vite preview` takes a lock per project; another preview may already be running on port 3200, so use `--bypass-lock --port <port>` when needed.
- Domain proxy: `hosting/diemtua-domain-proxy` (see its AGENTS.md/README) serves `https://diemtua.taquangkhoi.com` by forwarding to `diemtua-web`.

### Auth & data (Better Auth + Cloudflare D1)

We use **Better Auth** (`better-auth`) for authentication, with **Cloudflare D1** (SQLite) as the database for all app data, including Better Auth's tables.

- Env (`.env`, never commit): `BETTER_AUTH_SECRET` (≥32 chars, high entropy; `openssl rand -base64 32`), `BETTER_AUTH_URL` (base URL, e.g. `http://localhost:3000`).
- D1 database `diemtua-db`, ID `1e44889c-1b6f-4acb-b6ec-a533e74fbaca` (APAC), bound as `env.DB` in `web/cloudflare.config.ts`; `BETTER_AUTH_URL` is a text binding (`http://localhost:3000` in development mode, the production URL otherwise).
- Server: `web/src/lib/auth.ts` (`database` via Drizzle adapter, email/password enabled, `cf-connecting-ip`, `tanstackStartCookies()` last). Client: `web/src/lib/auth-client.ts`. Route: `web/src/routes/api/auth/$.ts`.
- Schema: `web/migrations/0001_better_auth.sql` (tables `user`, `session`, `account`, `verification`). Apply with `cd web && pnpm exec cf d1 migrations apply 1e44889c-1b6f-4acb-b6ec-a533e74fbaca [--local] --dir migrations`.
- Local secret lives in `web/.dev.vars` (gitignored). Production `BETTER_AUTH_SECRET` is set on Worker `diemtua-web` with `cf workers secrets update BETTER_AUTH_SECRET --worker diemtua-web --type secret_text --text <secret>`.
- Verified live: `GET /api/auth/ok` returns `{"ok":true}`; sign-up smoke test created a user and returned the `__Secure-better-auth.session_token` cookie (test user deleted afterward).
- No login required to view map, read knowledge, read reviews, or report incorrect info (see `web/AGENTS.md`).
- Remaining: `web/src/routes/account.tsx` still uses the demo localStorage auth in `web/src/lib/store.tsx`; wire `authClient` (sign-up/in/session/sign-out) when replacing demo auth. Regenerate/apply a migration when adding Better Auth plugins.

### Project skills

- Installed `Leonxlnx/taste-skill` project-level via `npx -y skills@latest add Leonxlnx/taste-skill -p -y` → `.agents/skills/{taste-copywriting,design-taste-frontend}` + `skills-lock.json` (commit `13efc5c`). `design-taste-frontend` ships ~112 MB of assets.
- Caveat: skills.sh security audit rated `design-taste-frontend` **Critical** (external downloads, command execution, indirect prompt injection; `library/sites.json` flagged malicious by one scanner, Snyk Medium on both skills). No blacklisted URLs or site text were found in the installed files, but review before invoking its scripts.
- Installed `pbakaus/impeccable` v4.13.20 project-level with `npx -y impeccable install --providers=opencode --scope=project --yes` → `.opencode/skills/impeccable/` (63 files, ~2.3 MB) and `.opencode/commands/impeccable.md`.
- Also updated the existing user-level copy in `~/.config/opencode` (was v4.9.0) with `npx -y impeccable update --user --providers=opencode --yes`.
- Update later with `npx -y impeccable update --providers=opencode --scope=project --yes`; usage is `/impeccable init` then `/impeccable critique <target>` in a fresh OpenCode session.
- `impeccable doctor` reports missing `PRODUCT.md` / `DESIGN.md` in `packages/design-tokens`, `packages/ui`, `web` — expected until `/impeccable init` is run per workspace. No browser hook support for OpenCode.

## Child DOX Index

- `web/AGENTS.md` — web app: product rules, design system, layout, trust/safety, routes and current implementation status (includes `web/README.md` as the design doc)
- `packages/AGENTS.md` — shared workspace packages (design tokens, UI)
- `hosting/AGENTS.md` — Cloudflare Workers hosting helpers and domain proxy
