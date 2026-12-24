# @diemtua/design-tokens

Shared design tokens (CSS custom properties) for all DiemTua frontends — colors (brand, semantic, AA strong text, surfaces/borders, focus, overlay), typography, radii, control sizes, spacing, elevation, motion, map-first layout (`--layout-*`) and desaturated light basemap (`--color-map-*`).

Values come from the design system in [`apps/web/AGENTS.md`](../../apps/web/AGENTS.md). The web app maps uiarc.dev (Arc v2) semantic tokens onto these values in `apps/web/src/arc-theme.css`, so Arc components inherit brand, semantic, radius, elevation and focus tokens instead of their defaults. The admin app maps the subset it uses into `apps/admin/src/styles.css`.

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
