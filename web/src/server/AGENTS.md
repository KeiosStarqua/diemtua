# web/src/server

## Purpose

Server-only application API logic behind `web/src/routes/api/app/$.ts`: reads/writes D1 through Drizzle and enforces auth/roles.

## Ownership

- `app.ts` owns `getAppState` (`GET /api/app/state`) and `handleAppAction` (`POST /api/app/...`).
- Auth session lookup uses `auth.api.getSession({ headers: request.headers })`; UI/client state lives in `web/src/lib/store.tsx`, not here.

## Local Contracts

- Routes/actions: `saved` (login), `reviews` (login; pending by default; overall computed server-side), `contributions` (login; pending), `contributions/moderate` (admin), `reports` (public; location derived from server `LOCATIONS`), `verifications` (admin; upsert override).
- Validate every request body with the matching Zod schema from `web/src/db/validation.ts`; reject unknown location IDs against `LOCATIONS`.
- Never trust client-supplied identity, role, author, status or timestamps; take them from the session or server clock.
- Parents only see their own contributions/my reviews/saved data; admins additionally see all contributions, reports and can moderate/verify. Guests receive only published reviews and verification overrides.
- API responses must not leak internal fields (map rows explicitly to `web/src/lib/app-types.ts` shapes).
- Throw `HttpError(status, message)` for expected failures; route returns JSON `{ error }` with that status; unexpected errors log server-side and return 500 Vietnamese message.

## Work Guidance

- Add new persisted business action as a case in `handleAppAction` + Zod schema + client method in `web/src/lib/store.tsx`, returning `{ ok: true }` then refreshing state client-side.
- Keep location review/contribution date strings as `YYYY-MM-DD` for existing UI (`formatDate`).

## Verification

- `cd web && pnpm typecheck && pnpm test`
- Local dev smoke against `http://localhost:3000`: state GET, signup/signin cookie, mutations, 401 anonymous, 403 parent on admin actions, 400 invalid input/location.

## Child DOX Index

- None.
