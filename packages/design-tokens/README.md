# @diemtua/design-tokens

Shared design tokens (CSS custom properties) for all DiemTua frontends — colors, typography, radii, spacing, map-first layout (`--layout-*`) and desaturated light basemap (`--color-map-*`).

Values come from the design system in [`web/AGENTS.md`](../../web/AGENTS.md).

## Usage

Add the package to a workspace app:

```sh
pnpm --filter web add "@diemtua/design-tokens@workspace:*"
```

Import it once at the app's global stylesheet entry:

```css
@import "@diemtua/design-tokens/tokens.css";
```

If the app uses Tailwind CSS v4, map the variables into `@theme` as needed:

```css
@theme {
  --color-primary: var(--color-primary);
  --radius-card: var(--radius-lg);
}
```

The font family is only declared, not loaded — import "Be Vietnam Pro" in the app.
