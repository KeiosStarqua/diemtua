# packages

## Purpose

Shared workspace packages consumed by `web/` (and future frontends): design tokens and UI primitives.

## Ownership

- `design-tokens/` — CSS custom properties (`tokens.css`); source of truth values documented in `web/AGENTS.md`
- `ui/` — shared shadcn/ui (Base UI flavor) React components, `globals.css`, `lib/utils.ts`

## Local Contracts

- Packages are `workspace:*` dependencies; add via `pnpm --filter web add "<name>@workspace:*"`.
- Each package has its own README with usage and its own AGENTS.md when it has distinct rules.

## Work Guidance

- Keep tokens in sync with `web/AGENTS.md`; `web` currently consumes `@diemtua/design-tokens` but not `@diemtua/ui` (it uses local `web/src/components/ui`).

## Verification

- `pnpm build` from repo root (turbo) covers workspace builds.

## Child DOX Index

- `design-tokens/AGENTS.md` — shared design token package
- `ui/AGENTS.md` — shared shadcn/ui component package
