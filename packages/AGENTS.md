# packages

## Purpose

Shared workspace packages consumed by `apps/web`, `apps/admin` and `apps/backend`: design tokens, UI primitives and the shared server/data core.

## Ownership

- `design-tokens/` — CSS custom properties (`tokens.css`); source of truth values documented in `apps/web/AGENTS.md`
- `ui/` — shared shadcn/ui (Base UI flavor) React components, `globals.css`, `lib/utils.ts` (not yet consumed by the apps)
- `core/` — `@diemtua/core`: Drizzle schema/client, validation, Better Auth, app API server state/actions, static locations and shared types/helpers

## Local Contracts

- Packages are `workspace:*` dependencies; add via `pnpm --filter <app> add "<name>@workspace:*"`.
- Each package has its own README with usage and its own AGENTS.md when it has distinct rules.
- Shared source packages export `.ts` files through `package.json` `exports`; apps consume them as `@diemtua/*`.

## Work Guidance

- Keep tokens in sync with `apps/web/AGENTS.md`; `apps/web` and `apps/admin` consume `@diemtua/design-tokens` and `@diemtua/core` (both still use local UI primitives, not `@diemtua/ui`).
- Add new shared server/data logic to `core/`, not to either app.

## Verification

- Root `just check` (or `just typecheck test build`) covers core tests/types and both app builds; `pnpm build` from repo root (turbo) covers workspace builds.

## Child DOX Index

- `design-tokens/AGENTS.md` — shared design token package
- `ui/AGENTS.md` — shared shadcn/ui component package
- `core/AGENTS.md` — shared server/auth/data package (`src/db/AGENTS.md`, `src/server/AGENTS.md`)
