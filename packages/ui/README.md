# @diemtua/ui

Shared shadcn/ui React components for all DiemTua frontends.

Set up from the [shadcn/ui installation guide](https://ui.shadcn.com/docs/installation) with `base-nova` style, Tailwind CSS v4, and CSS variables.

## Usage

Add the package to a workspace app:

```sh
pnpm --filter web add "@diemtua/ui@workspace:*"
```

Import the global styles once in the app's stylesheet entry, before other styles:

```css
@import "@diemtua/ui/globals.css";
```

Import components, hooks and utilities from the package:

```tsx
import { Button } from "@diemtua/ui/components/button"
import { cn } from "@diemtua/ui/lib/utils"
```

## Adding components

Run the shadcn CLI from `packages/ui` (or pass `-c packages/ui`):

```sh
pnpm dlx shadcn@latest add <component>
```

`components.json` routes generated files to `src/components`, `src/lib`, and `src/hooks`.
