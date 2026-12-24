# design-tokens

## Purpose

`@diemtua/design-tokens`: shared CSS custom properties for DiemTua frontends — colors, typography, radii, spacing, map-first layout (`--layout-*`), desaturated light basemap (`--color-map-*`).

## Ownership

- `tokens.css` — all token values
- `package.json`, `README.md` — package metadata and usage

## Local Contracts

- Values come from the design system in `apps/web/AGENTS.md`; update both together.
- Import once at the app's global stylesheet entry: `@import "@diemtua/design-tokens/tokens.css";`.
- Font family is declared, not loaded — the app imports "Be Vietnam Pro".
- Tailwind v4 apps map variables into `@theme` as needed.

## Work Guidance

(empty)

## Verification

(empty)

## Child DOX Index

No child AGENTS.md files.
