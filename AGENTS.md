# DiemTua project instructions

## Cloudflare account

All Cloudflare API, CLI, and MCP operations for this repository MUST use the **DiemTua** account:

- Account name: `DiemTua`
- Account ID: `9b8a920ea27540caef2d39378aefd1fb`

Never default to the personal `Tôi Khôi` account (`6f0e8a84fd27c1b729460e099c94db00`) or any other account. Always pass the DiemTua `account_id` explicitly to Cloudflare calls.

Note: the Cloudflare MCP `accounts_list` tool may only show `Tôi Khôi`; `user_memberships_list` show the full set of memberships including DiemTua. Use the DiemTua account ID above regardless.

## Deploy (Cloudflare Workers)

The `web/` TanStack Start app deploys with `cf` (Cloudflare CLI 1.0) + `@cloudflare/vite-plugin` v2:

- Config: `web/cloudflare.config.ts` (Worker `diemtua-web`, `accountId` pinned to DiemTua, entrypoint `@tanstack/react-start/server-entry`, compatibility date `2026-12-24`).
- Deploy: `cd web && pnpm deploy` (runs `cf deploy`, which builds with Vite and uploads to Cloudflare). Local preview: `pnpm build && pnpm exec vite preview`.
- Account `workers.dev` subdomain: `diemtua` (registered 2026-12-24). Live URL: https://diemtua-web.diemtua.workers.dev
- Build output: `web/.cloudflare/output/` (gitignored); generated types: `web/.cloudflare/types/` (gitignored).
- `workerd` is approved in root `pnpm-workspace.yaml` `allowBuilds` so installs don't fail on ignored build scripts.
- Note: an existing Worker named `web` already exists in the DiemTua account (custom domain `hackrack.taquangkhoi.com`), so this app uses `diemtua-web` instead to avoid overwriting it.
- `vite preview` takes a lock per project; another preview may already be running on port 3200, so use `--bypass-lock --port <port>` when needed.

## Auth & data (Better Auth + Cloudflare D1)

We use **Better Auth** (`better-auth`) for authentication, with **Cloudflare D1** (SQLite) as the database for all app data, including Better Auth's tables.

Installation notes (from https://better-auth.com/docs/installation), adapted to this stack (`web/`, TanStack Start + React 19, Cloudflare Workers):

- Install: `pnpm add better-auth` in `web/`.
- Env (`.env`, never commit): `BETTER_AUTH_SECRET` (≥32 chars, high entropy; `openssl rand -base64 32`), `BETTER_AUTH_URL` (base URL, e.g. `http://localhost:3000`).
- Server instance: `web/src/lib/auth.ts` exporting `auth` (`export const auth = betterAuth({...})`). Wire `database` to the D1 binding via a Better Auth D1/SQLite adapter (use `better-auth/minimal` with a DB adapter if bundle size matters).
- Schema/tables: generate with `pnpm dlx auth@latest generate` (or create core schema manually); with Kysely the CLI can `migrate`. Apply generated SQL to D1 (`wrangler d1 execute ...` / D1 migrations) — Better Auth tables live in D1 too.
- Handler: TanStack Start catch-all route `web/src/routes/api/auth/$.ts` forwarding GET/POST to `auth.handler(request)`.
- Cookies: add `tanstackStartCookies()` from `better-auth/tanstack-start` as the **last** plugin in `plugins` so sign-in/sign-up cookies are set.
- Client: `web/src/lib/auth-client.ts` with `createAuthClient` from `better-auth/react` (`baseURL` optional on same domain).
- Methods: enable `emailAndPassword`, `socialProviders`, and optional plugins (passkey, username, magic link) as needed.
- No login required to view map, read knowledge, read reviews, or report incorrect info (see `web/AGENTS.md`).

### Implemented (2026-12-24)

- D1 database `diemtua-db`, ID `1e44889c-1b6f-4acb-b6ec-a533e74fbaca` (APAC), bound as `env.DB` in `web/cloudflare.config.ts`; `BETTER_AUTH_URL` is a text binding (`http://localhost:3000` in development mode, the production URL otherwise).
- Server: `web/src/lib/auth.ts` (`database: env.DB`, email/password enabled, `cf-connecting-ip`, `tanstackStartCookies()` last). Client: `web/src/lib/auth-client.ts`. Route: `web/src/routes/api/auth/$.ts`.
- Schema: `web/migrations/0001_better_auth.sql` (tables `user`, `session`, `account`, `verification`). Apply with `cd web && pnpm exec cf d1 migrations apply 1e44889c-1b6f-4acb-b6ec-a533e74fbaca [--local] --dir migrations`.
- Local secret lives in `web/.dev.vars` (gitignored). Production `BETTER_AUTH_SECRET` is set on Worker `diemtua-web` with `cf workers secrets update BETTER_AUTH_SECRET --worker diemtua-web --type secret_text --text <secret>`.
- Verified live: `GET /api/auth/ok` returns `{"ok":true}`; sign-up smoke test created a user and returned the `__Secure-better-auth.session_token` cookie (test user deleted afterward).
- Remaining: `web/src/routes/account.tsx` still uses the demo localStorage auth in `web/src/lib/store.tsx`; wire `authClient` (sign-up/in/session/sign-out) when replacing demo auth. Regenerate/apply a migration when adding Better Auth plugins.

## Project skills (2026-12-24)

- Installed `Leonxlnx/taste-skill` project-level via `npx -y skills@latest add Leonxlnx/taste-skill -p -y` → `.agents/skills/{taste-copywriting,design-taste-frontend}` + `skills-lock.json` (commit `13efc5c`). `design-taste-frontend` ships ~112 MB of assets.
- Caveat: skills.sh security audit rated `design-taste-frontend` **Critical** (external downloads, command execution, indirect prompt injection; `library/sites.json` flagged malicious by one scanner, Snyk Medium on both skills). No blacklisted URLs or site text were found in the installed files, but review before invoking its scripts.

### Impeccable (2026-12-24)

- Installed `pbakaus/impeccable` v4.13.20 project-level with `npx -y impeccable install --providers=opencode --scope=project --yes` → `.opencode/skills/impeccable/` (63 files, ~2.3 MB) and `.opencode/commands/impeccable.md`.
- Also updated the existing user-level copy in `~/.config/opencode` (was v4.9.0) with `npx -y impeccable update --user --providers=opencode --yes`.
- Update later with `npx -y impeccable update --providers=opencode --scope=project --yes`; usage is `/impeccable init` then `/impeccable critique <target>` in a fresh OpenCode session.
- `impeccable doctor` reports missing `PRODUCT.md` / `DESIGN.md` in `packages/design-tokens`, `packages/ui`, `web` — expected until `/impeccable init` is run per workspace. No browser hook support for OpenCode.

