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
