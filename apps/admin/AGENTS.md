# admin

## Purpose

Separate TanStack Start + React 19 + TypeScript + Tailwind CSS v4 admin app (Worker `diemtua-admin`) for moderation, location verification, report review and user role management. Shares the same D1 `diemtua-db`, Better Auth user/session tables and `@diemtua/core` server API with `apps/web`.

## Ownership

- `src/routes/index.tsx` — admin sign-in (email/password only, no signup UI), forbidden screen for non-admin accounts, and admin dashboard (content moderation, location verification, reports table, user role management)
- `src/routes/api/auth/$.ts` — Better Auth handler from `@diemtua/core/auth` (admin Worker's own host-scoped session cookie)
- `src/routes/api/app/$.ts` — shared app API handler from `@diemtua/core/server/app`
- `src/lib/api.ts` — fetch client for `/api/app/state`, `contributions/moderate`, `verifications`, `users/role`
- `src/styles.css` — admin-only Tailwind v4 entry mapping `@diemtua/design-tokens` tokens; Phosphor icons (`@phosphor-icons/react`)
- `cloudflare.config.ts` — Worker `diemtua-admin` bound to DiemTua account, D1 `diemtua-db`, and its own `BETTER_AUTH_URL` (`http://localhost:3001` dev / `https://admin.diemtua.taquangkhoi.com` prod; `TRUSTED_ORIGINS` also allows the `diemtua-admin.diemtua.workers.dev` alias)

## Local Contracts

- Admin-only access is enforced server-side by `requireAdmin` in `@diemtua/core/server/app.ts`; the UI forbidden screen is only presentation. Never trust client role state.
- User role management (`POST /api/app/users/role`) is admin-only and validated by `setUserRoleSchema`; an admin cannot demote their own account. Only roles change here, no user deletion.
- Do not add signup UI; admin accounts can also be promoted by explicit SQL (see root `AGENTS.md`).
- Vietnamese copy, WCAG 2.2 AA, 44px touch targets, Phosphor icons only, Warm Minimalism tokens from `@diemtua/design-tokens`; UI must not rely on color alone.
- Every mutation validates server-side through shared Zod schemas; no DB credentials or service logic in components.
- Run `pnpm generate-routes` after adding/renaming routes. `#/*` import alias maps to `src/*`; shared code comes from `@diemtua/core/*`.
- Deploy with `cd apps/admin && pnpm deploy` or root `just deploy-admin`; verify `https://admin.diemtua.taquangkhoi.com` (custom domain via `hosting/diemtua-domain-proxy`; `https://diemtua-admin.diemtua.workers.dev` still works).

## Work Guidance

- Quick start: `pnpm install` from repo root, then apply local migrations once (`cd apps/admin && pnpm db:migrate:local`, uses `apps/web/migrations`), then `just dev-admin` (http://localhost:3001) or `cd apps/admin && pnpm dev`.
- After verified changes, auto-deploy per root `AGENTS.md` (`just deploy-admin`) and smoke-check the live Worker.
- `pnpm install` links workspace `@diemtua/core`; do not copy shared schema/validation/server files into this app.

## Verification

- `cd apps/admin && pnpm typecheck && pnpm build`
- Local smoke: admin sign-in returns admin state; moderate a contribution; change location verification; promote/demote another user and confirm self-demotion returns 400; parent account sees forbidden screen and admin API returns 403; anonymous admin mutation returns 401.

## Child DOX Index

No child AGENTS.md files; this doc owns everything under `apps/admin/`.
