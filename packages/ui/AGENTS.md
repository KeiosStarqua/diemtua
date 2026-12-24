# ui

## Purpose

`@diemtua/ui`: shared shadcn/ui React components, hooks and utilities for DiemTua frontends (base-nova style, Tailwind CSS v4, CSS variables).

## Ownership

- `src/components/` — button, card
- `src/lib/utils.ts` — `cn` helper
- `src/styles/globals.css` — shared global styles
- `components.json`, `package.json` — shadcn config and metadata

## Local Contracts

- Add components with the shadcn CLI from `packages/ui` (`pnpm dlx shadcn@latest add <component>`); `components.json` routes generated files to `src/components`, `src/lib`, `src/hooks`.
- Import from the package surface (`@diemtua/ui/components/button`, `@diemtua/ui/lib/utils`) and global styles once at app entry (`@import "@diemtua/ui/globals.css";`).
- Not yet consumed by `web` (it uses its own Radix/shadcn ui under `web/src/components/ui`).

## Work Guidance

- Follow root `AGENTS.md` architecture and UI principles.

## Verification

(empty)

## Child DOX Index

No child AGENTS.md files.
