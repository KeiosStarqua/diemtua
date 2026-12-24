# core/src/server

## Purpose

Server-only application API logic mounted at `apps/web/src/routes/api/app/$.ts` and `apps/admin/src/routes/api/app/$.ts`: reads/writes D1 through Drizzle and enforces auth/roles.

## Ownership

- `app.ts` owns `getAppState` (`GET /api/app/state`) and `handleAppAction` (`POST /api/app/...`).
- Auth session lookup uses `auth.api.getSession({ headers: request.headers })`; web UI state lives in `apps/web/src/lib/store.tsx`, admin UI state/actions in `apps/admin/src/lib/api.ts` + `apps/admin/src/routes/index.tsx`, not here.

## Local Contracts

- Routes/actions: `saved` (login), `reviews` (login; pending by default; overall computed server-side), `contributions` (login; pending), `contributions/moderate` (admin), `reports` (public; location derived from the DB `location` row), `articles/save` (admin; upsert by slug, empty reviewer stored as null), `articles/delete` (admin; 404 if missing), `users/role` (admin; updates `user.role`, rejects self-demotion with 400), `users/create`/`users/update`/`users/delete` (admin; full user CRUD through Better Auth credential accounts; create/update accept email or username and require at least one, username-only users store `<username>@users.diemtua.invalid` internally while `mapUser`/`getSessionUser` expose `username` and hide placeholder emails; duplicate username/email rejected with 400; self-demotion/self-delete rejected with 400; password reset revokes target sessions), `verifications` (admin; upsert override), `locations/save` (admin; upsert full location by slug id), `locations/delete` (admin; deletes location row + its verification override; reviews are kept).
- `GET /api/app/state` always includes `locations` and `articles` (articles ordered newest `updatedAt` first) for guests and signed-in users; articles and locations are public content, mutations are admin-only.
- Validate every request body with the matching Zod schema from `packages/core/src/db/validation.ts`; reject unknown location IDs by checking the `location` table.
- Never trust client-supplied identity, role, author, status or timestamps; take them from the session or server clock.
- Parents only see their own contributions/my reviews/saved data; admins additionally see all contributions, reports, users (id, name, email, role, createdAt only — never password) and can moderate/verify/manage roles/edit articles. Guests receive published reviews, verification overrides and all articles.
- API responses must not leak internal fields (map rows explicitly to `packages/core/src/lib/app-types.ts` shapes).
- Throw `HttpError(status, message)` for expected failures; route returns JSON `{ error }` with that status; unexpected errors log server-side and return 500 Vietnamese message.

## Work Guidance

- Add new persisted business action as a case in `handleAppAction` + Zod schema + client method in `apps/web/src/lib/store.tsx` and, for admin-only operations, `apps/admin/src/lib/api.ts`, returning `{ ok: true }` then refreshing state client-side.
- Keep location review/contribution date strings as `YYYY-MM-DD` for existing UI (`formatDate`).

## Verification

- `cd packages/core && pnpm typecheck && pnpm test`
- Local dev smoke against `http://localhost:3000` (web) and `http://localhost:3001` (admin): state GET, signup/signin cookie, mutations, 401 anonymous, 403 parent on admin actions, 400 invalid input/location.

## Child DOX Index

- None.
