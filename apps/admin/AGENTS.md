# admin

## Purpose

Separate TanStack Start + React 19 + TypeScript + Tailwind CSS v4 admin app (Worker `diemtua-admin`) for moderation, knowledge library management, location verification, report review and user management. Shares the same D1 `diemtua-db`, Better Auth user/session tables and `@diemtua/core` server API with `apps/web`.

## Ownership

- `src/routes/_admin.tsx` — pathless layout: loads app state, gates admin sign-in (email or username + password via `signInWithIdentifier`, no signup UI) and forbidden screen for non-admin accounts, renders header/nav/logout/feedback and provides `useAdmin()` context
- `src/routes/_admin.index.tsx` — overview page (`/`) with counts and links to each admin section
- `src/routes/_admin.moderation.tsx` — `/moderation` content moderation queue
- `src/routes/_admin.knowledge.tsx` — `/knowledge` knowledge library CRUD (create, edit, delete articles with kind/category/author/reviewer/dates/references/sections; slug read-only when editing)
- `src/routes/_admin.locations.tsx` — `/locations` map location CRUD (create/edit/delete, categories, coordinates, ages, verification status, services, support needs, professionals)
- `src/routes/_admin.verification.tsx` — `/verification` location verification statuses
- `src/routes/_admin.reports.tsx` — `/reports` community reports table
- `src/routes/_admin.users.tsx` — `/users` user CRUD (create with email and/or username, username-only accounts, edit name/username/email/role/password, password auto-generate button, delete, quick role toggle; generated passwords shown in success feedback)
- `src/routes/_admin.account.tsx` — `/account` self-service change password (`authClient.changePassword` with `revokeOtherSessions: true`)
- `src/routes/api/auth/$.ts` — Better Auth handler from `@diemtua/core/auth` (admin Worker's own host-scoped session cookie)
- `src/routes/api/app/$.ts` — shared app API handler from `@diemtua/core/server/app`
- `src/lib/admin-context.tsx` — `AdminContext`/`useAdmin` shared by authenticated pages
- `src/lib/ui.tsx` — shared admin button/input classes, feedback banner, status badge and `Panel` layout
- `src/lib/api.ts` — fetch client for `/api/app/state`, `contributions/moderate`, `verifications`, `articles/save`, `articles/delete`, `locations/save`, `locations/delete`, `users/role`, `users/create`, `users/update`, `users/delete`
- `src/styles.css` — admin-only Tailwind v4 entry mapping `@diemtua/design-tokens` tokens; Phosphor icons (`@phosphor-icons/react`)
- `cloudflare.config.ts` — Worker `diemtua-admin` bound to DiemTua account, D1 `diemtua-db`, and its own `BETTER_AUTH_URL` (`http://localhost:3001` dev / `https://admin.diemtua.taquangkhoi.com` prod; `TRUSTED_ORIGINS` also allows the `diemtua-admin.diemtua.workers.dev` alias)

## Local Contracts

- Admin-only access is enforced server-side by `requireAdmin` in `@diemtua/core/server/app.ts`; the UI forbidden screen is only presentation. Never trust client role state.
- User CRUD is admin-only and validated by `createUserSchema`, `updateUserSchema`, `deleteUserSchema` and `setUserRoleSchema`; create/update require at least one of email or username (username 3–30 `[A-Za-z0-9_.]`, stored lowercase), username-only users show `@username` instead of the hidden placeholder email. Format the password field with the “Tạo mật khẩu” generator but never weaken server-side min-8 validation. Admins cannot demote or delete their own account. Editing another user's password revokes their sessions; deleting a user cascades their reviews, contributions and saved locations and is confirmed in the UI.
- Do not add signup UI; admin accounts can also be promoted by explicit SQL (see root `AGENTS.md`).
- Vietnamese copy, WCAG 2.2 AA, 44px touch targets, Phosphor icons only, Warm Minimalism tokens from `@diemtua/design-tokens`; UI must not rely on color alone.
- `/knowledge` saves articles via `articles/save` (upsert by slug; slug editable only when creating, delete with inline confirmation); articles appear publicly on web `/knowledge` immediately after save.
- Every mutation validates server-side through shared Zod schemas; no DB credentials or service logic in components.
- Admin routes live under the `_admin` pathless layout (`/`, `/moderation`, `/knowledge`, `/locations`, `/verification`, `/reports`, `/users`, `/account`); authenticated pages use `useAdmin()` from `src/lib/admin-context.tsx` for state/refresh/feedback. Add new features as child routes under `_admin`, not in the layout.
- Run `pnpm generate-routes` after adding/renaming routes. `#/*` import alias maps to `src/*`; shared code comes from `@diemtua/core/*`.
- Deploy with `cd apps/admin && pnpm deploy` or root `just deploy-admin`; verify `https://admin.diemtua.taquangkhoi.com` (custom domain via `hosting/diemtua-domain-proxy`; `https://diemtua-admin.diemtua.workers.dev` still works).

## Work Guidance

- Quick start: `pnpm install` from repo root, then apply local migrations once (`cd apps/admin && pnpm db:migrate:local`, uses `apps/web/migrations`), then `just dev-admin` (http://localhost:3001) or `cd apps/admin && pnpm dev`.
- After verified changes, auto-deploy per root `AGENTS.md` (`just deploy-admin`) and smoke-check the live Worker.
- `pnpm install` links workspace `@diemtua/core`; do not copy shared schema/validation/server files into this app.

## Verification

- `cd apps/admin && pnpm typecheck && pnpm build`
- Local smoke: routes `/`, `/moderation`, `/knowledge`, `/verification`, `/reports`, `/users`, `/account` return 200; create/edit/delete an article on `/knowledge` and confirm it appears/disappears in web `/knowledge`; admin sign-in returns admin state; moderate a contribution; change location verification; change own password (wrong current password rejected, old password stops signing in, new works, other sessions revoked); promote/demote another user and confirm self-demotion returns 400; create username-only / email-only / both users (generated password accepted), edit username/email/role/password, verify sign-in by email or username, and delete another user while self-delete returns 400; parent account sees forbidden screen and admin API returns 403; anonymous admin mutation returns 401.

## Child DOX Index

No child AGENTS.md files; this doc owns everything under `apps/admin/`.
