# apps/web

## Purpose

TanStack Start + React 19 + TypeScript + Tailwind CSS v4 web app for **Bản đồ hỗ trợ trẻ có nhu cầu đặc biệt** — a location-first platform for parents of children with ADHD / special needs (medical, assessment, special education). Deployed as Worker `diemtua-web` (see root `AGENTS.md`). Admin tools live in a separate app, `apps/admin`; shared server/auth/data code lives in `@diemtua/core` (`packages/core`).

## Ownership

- `src/routes/` — TanStack file-based routes (`/`, `/knowledge`, `/locations/$locationId`, `/community`, `/account`, `/api/auth/$`, `/api/app/$`)
- `src/components/` — app components (`Header`, `Footer`, `SupportMap`, `LocationPickerMap`, `LocationCard`, `ui.tsx`) and shadcn/ui primitives under `src/components/ui/`
- `src/components/ui` primitives — shadcn/ui (Radix primitives, CVA, `cn`): `button`, `card`, `badge`, `input`, `textarea`, `label`, `select`, `checkbox`, `radio-group`, `alert`, `toggle`, `separator`.
- `src/components/arc/` — uiarc.dev Arc v2 free components and blocks (CSS Modules, `motion`, local Vietnamese copy); `src/arc-theme.css` maps Arc semantic tokens to `@diemtua/design-tokens` (light theme, flat surfaces, brand accents). `src/lib/arc-router-link.tsx` adapts internal links for `ArcProvider`; `ToastStackProvider`/`ToastStack` wrap the app in `src/routes/__root.tsx`.
- `src/lib/` — parent app store (`store.tsx`), map style, Arc router link adapter
- Knowledge constants/types come from `@diemtua/core/lib/knowledge`; articles are loaded from D1 through `useApp().articles` (`/api/app/state`) and managed in `apps/admin` (`/knowledge`); `src/data/` no longer exists. Map locations come from `/api/app/state` (`useApp().locations`, D1 `location` table)
- Shared schema/auth/server changed out of this app into `packages/core` (import `@diemtua/core/*`); `src/db` and `src/server` no longer exist here
- `cloudflare.config.ts`, `wrangler` bindings, `migrations/`, `apps/web/README.md` design doc

## Local Contracts

Website is **location-first**, **not** a hospital portal or children's site.

- Language: Vietnamese (UI copy), warm/trustworthy/empathetic tone.
- Design style: Warm Minimalism; core pillars: Clarity, Trust, Empathy, Accessibility.
- Target: WCAG 2.2 AA. Never use color alone to distinguish map categories.
- Map-first (directory-first, content-second); see `apps/web/README.md` for layout, map palette, navigation and content rules.

### Information architecture (3 branches)

1. **Bản đồ hỗ trợ** — Đơn vị y khoa · Đơn vị lượng giá · Giáo dục đặc biệt · Chi tiết cơ sở
2. **Kiến thức về đa dạng thần kinh** — Tìm hiểu ADHD · Nghiên cứu khoa học · Hướng dẫn phụ huynh · Thư viện tài liệu
3. **Cộng đồng** — Đánh giá cơ sở · Chia sẻ trải nghiệm · Đề xuất địa điểm · Báo cáo thông tin sai

Plus **Tài khoản phụ huynh**: Đăng nhập · Địa điểm đã lưu · Đánh giá của tôi · Đóng góp của tôi.

### Layout rules

- Map-first: desktop = left directory sidebar (380–440px) + interactive map + detail panel (420–480px), 72px global nav, full-viewport height, no hero banner; search by name, service, area; list synced with visible map bounds; "near me" location mode.
- Mobile = full-screen map + draggable bottom sheet directory; switch Map View / List View; bottom nav: Bản đồ, Kiến thức, Cộng đồng, Tài khoản.
- Map style: desaturated light basemap so support locations stand out; medical `#356DA6`, assessment `#7957A8`, special education `#28785C`.
- Max content width 1440px; grid desktop 12 / tablet 8 / mobile 4 columns.
- Location detail sections: Overview, Services, Eligibility, Professionals, Pricing, Contact, Opening hours, Reviews, Verification, Report. Primary actions: **Liên hệ cơ sở** and **Chỉ đường**.
- No login required to view map, read knowledge, read reviews, or report incorrect info.

### Design tokens (source of truth)

Tokens live in `packages/design-tokens/tokens.css` and `src/styles.css`; `src/styles.css` maps them to shadcn/ui semantic variables in `@theme` and keeps global element styles in `@layer base`.

```css
:root {
  --color-primary: #176B60;
  --color-primary-hover: #124C44;
  --color-primary-soft: #E7F3EF;
  --color-background: #F7F8F5;
  --color-surface: #FFFFFF;
  --color-surface-muted: #EEF2EE;
  --color-border: #D4DDD7;
  --color-border-subtle: #E4EAE6;
  --color-border-strong: #B9C8C1;
  --color-text: #20312E;
  --color-text-secondary: #60736C;
  --color-text-muted: #52655F;
  --color-focus: #176B60;
  --color-overlay: rgb(18 30 28 / 0.44);
  --color-medical: #356DA6;        /* Đơn vị y khoa */
  --color-assessment: #7957A8;     /* Đơn vị lượng giá */
  --color-special-education: #28785C; /* Giáo dục đặc biệt */

  /* AA text on tinted surfaces (>= 6:1 on --color-surface) */
  --color-success-strong: #1C5D3A;
  --color-warning-strong: #7C4F0E;
  --color-error-strong: #963838;
  --color-info-strong: #1F4F7A;
  --color-medical-strong: #306295;
  --color-assessment-strong: #6D4E97;
  --color-special-strong: #246C53;

  /* Map basemap (desaturated light) */
  --color-map-background: #F2F4F0;
  --color-map-water: #DCE6EC;
  --color-map-road: #FFFFFF;
  --color-map-park: #E3ECE4;
  --color-map-label: #5C6F68;

  /* Map-first layout */
  --layout-nav-height: 72px;
  --layout-sidebar-min: 380px;
  --layout-sidebar-max: 440px;
  --layout-detail-min: 420px;
  --layout-detail-max: 480px;
  --layout-viewport-height: 100dvh;
  --color-success: #24764B;
  --color-warning: #A36A17;
  --color-error: #B84646;
  --color-info: #285D91;
  --font-sans: "Be Vietnam Pro", Inter, sans-serif;
  --font-size-base: 16px;

  /* Elevation — soft warm-green tinted neutral */
  --elevation-resting: 0 1px 2px rgb(32 49 46 / 0.06);
  --elevation-raised: 0 8px 24px -10px rgb(32 49 46 / 0.18), 0 1px 3px rgb(32 49 46 / 0.06);
  --elevation-floating: 0 18px 40px -12px rgb(32 49 46 / 0.24), 0 2px 8px rgb(32 49 46 / 0.08);

  /* Focus + motion (interface motion under 300ms; exits quicker than entries) */
  --focus-width: 3px; --focus-offset: 2px;
  --motion-duration-instant: 80ms; --motion-duration-fast: 140ms;
  --motion-duration-standard: 180ms; --motion-duration-considered: 280ms;
  --motion-ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
  --motion-ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
  --motion-ease-exit: cubic-bezier(0.7, 0, 0.84, 0);
  --motion-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* Radii + control sizes (44–48px primary touch targets) */
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px;
  --radius-btn: 8px; --radius-card: 12px; --radius-modal: 16px; --radius-pill: 9999px;
  --control-size-sm: 36px; --control-size-md: 44px; --control-size-lg: 48px;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px;
}
```

- Type scale: Display 40/700/1.2 · H1 32/600/1.3 · H2 24/600/1.4 · H3 20/600/1.4 · Body 16/400/1.6 · Small 14/400/1.5 · Label 14/500/1.5.
- Components: button radius 8px, height 44–48px; input radius 8px; card radius 12px; modal radius 16px; border 1px; icon 20–24px.
- A provider may offer multiple service types: markers, filters and info cards must support this and not rely on color alone.

### Trust, safety & privacy (non-negotiable)

- Verification labels are factual, not a certification of treatment quality: **Đã xác minh** (identity/activity checked against published criteria), **Chưa xác minh** (community-contributed, not fully checked), **Cần cập nhật** (info may have changed). Never use "Đã xác minh" to imply quality endorsement.
- Never ask parents for child diagnosis records or health data to use normal features.
- Reviews: require moderation, right of provider reply; show rating components (Chất lượng dịch vụ, Giao tiếp với phụ huynh, Môi trường dành cho trẻ, Minh bạch chi phí, Trải nghiệm tổng thể); allow anonymous ("Không công khai tên của tôi"); never display parent ratings as evidence of treatment efficacy; never share child name/photos/medical record.
- Knowledge articles must show author + medical reviewer (if any), publish/update dates, references, and distinguish scientific research vs professional guidance vs personal experience; plain-language explanations of jargon; separate evidence from opinion.
- Contribution flow: enter name/type → pick location on map + address → contact/services/source → submit for moderation → admin checks → published. Only Admins can moderate content or verify locations.

### Current implementation status

- Scaffold: TanStack Start + React 19 + Tailwind CSS v4, pnpm. Routes implement the map, knowledge, community and account flows.
- UI components: shadcn/ui (Radix primitives, CVA, `cn`) under `src/components/ui/` — `button`, `card`, `badge`, `input`, `textarea`, `label`, `select`, `checkbox`, `radio-group`, `alert`, `toggle`, `separator`. Use these; legacy `.btn`/`.card`/`.input`/`.select`/`.textarea`/`.chip` CSS is removed. The separate `packages/ui` package (Base UI) is not yet consumed by `apps/web`.
- Map: MapLibre GL JS with **https://openfreemap.org/** vector basemap (`https://tiles.openfreemap.org/styles/liberty`).
- Map worker: MapLibre v6 expects `setWorkerUrl()` under bundlers; both maps point to `${BASE_URL}maplibre-gl-worker.mjs`, so keep `public/maplibre-gl-worker.mjs` in sync with `node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs` on upgrades (without it the canvas silently stays blank).
- Auth & data: Better Auth + Drizzle ORM + Cloudflare D1 (`diemtua-db`) — auth and business data (locations, saved locations, reviews, contributions, reports, verification overrides) persist via `/api/app/*` through `@diemtua/core/server/app`; `src/lib/store.tsx` no longer uses localStorage; `account.tsx` uses `authClient` (email/password sign-up; sign-in accepts email or username via `signInWithIdentifier`; sign-out) for parent features only (admin moderation/verification/reports UI moved to `apps/admin`). Username-only accounts created in admin sign in with their username; the user menu shows `@username` when no public email exists. `store.tsx` exposes `ready` after the first state fetch; knowledge pages (`/knowledge`, `/knowledge/$slug`) and the Header command palette read `articles` from it and show loading states until ready. Map locations are DB rows managed in `apps/admin` (`/locations`), seeded from `packages/core/src/data/locations.ts` via migrations `0004_seed_locations.sql` (demo rows, removed by `0007_remove_seed_locations.sql`) and `0006_seed_real_locations.sql` (12 real providers, 3 `unverified` pending review); pages read them from `useApp().locations`. See root `AGENTS.md` and `packages/core/src/{db,server}/AGENTS.md` for schema/migration rules and local inspection pitfalls.
- Recommended future stack (not yet installed): Storybook, next-intl.
- Demo/spec UI in the design doc is illustrative only, not live behavior; contrast and accessibility must be tested when built.
- Kiến thức section is titled **Kiến thức về đa dạng thần kinh**, headline **Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt** (`Header.tsx`: full label at lg+, short "Kiến thức" at md/mobile; `Footer.tsx`; `routes/knowledge/index.tsx`; `routes/knowledge/$slug.tsx` back link). `/knowledge` layout: `Cách đọc thư viện` legend beside the hero, category counts + result count, mobile horizontal filter strip, newest article featured, whole-card links, sorted by update date, duplicate kind/category labels hidden, `Tác giả:` prefix.
- 2026-12-24 uiarc.dev (Arc v2) free UI integration:
  - Installed free components/blocks into `src/components/arc/` via shadcn CLI (`motion`, `@hugeicons/*`, individual `@radix-ui/react-*` added to `apps/web/package.json`). Arc components use CSS Modules and semantic tokens; `src/arc-theme.css` loads after `src/components/arc/foundation.css` and maps Arc tokens to DiemTua tokens. `packages/design-tokens/tokens.css` gained surface/border, AA strong, elevation, focus, control-size and motion tokens (documented in the token block above); `apps/web/README.md` and `packages/design-tokens/README.md` describe them.
  - Shell: Header has Arc command palette (`⌘/Ctrl+K`) over locations/articles/pages, `Kbd` hint, `UserMenu` for signed-in users and dismissible `AnnouncementBar` on non-map routes; Footer uses the Arc `SiteFooter` block with DiemTua copy; root wraps `ToastStackProvider` and renders `ToastStack` (offset above mobile bottom nav).
  - Map `/`: `SearchField` (ids `search-sidebar`/`search-mobile`), `ChipGroup` categories, `MorphSelect` distance/age, `FilterToolbar` for active filters (short bilingual-safe labels), mobile `BottomSheet` filters, `SegmentedControl` Map/List switch, `FloatingButtonGroup` near-me/reset controls, `Tooltip`, `AnimatedCounter` result count, `EmptyState`; `LocationCard` uses `Tooltip` for verification explanation and actions.
  - Location detail: `Tabs` (Thông tin chung / Chuyên môn & chi phí / Đánh giá; contact/trust/report stay outside tabs), `Rating` for metrics and summary breakdown, `FormField`+arc `Textarea`, `RadioCards` report reasons inside `Dialog`, `Checkbox`, `Alert`, `Badge`, `StatusDot`, `Avatar`, `ExpandableText`, `CopyButton`, `Breadcrumb`, `Accordion` (verification criteria/source), toast feedback; store calls/payloads unchanged.
  - Knowledge: `ChipGroup` category filter with counts, added client-side `SearchField` over title/summary/author/category/kind (diacritic-insensitive), `FilterToolbar`, `EmptyState`, `TextReveal` h1, `Badge`, `StatsBand` block with real data-derived stats, `FaqSection` block (Vietnamese FAQ); article detail has `Breadcrumb`, `ExpandableText` summary, `Accordion` for references (open by default) and `CtaSection` block.
  - Community: `Stepper` wizard, `FormField` + Arc `Input`/`Textarea`, `ChipGroup` categories, `TagInput` services (string payload preserved), `Alert` error/success, toast feedback. Phone kept on `FormField` + `Input type="tel"` because Arc `PhoneInput` only supports 9-digit VN mobile numbers and would truncate landlines.
  - Account: `Tabs` for auth mode (email/password Better Auth unchanged), Arc `FormField`/`Input`/`PasswordField`/`PasswordStrength` with Vietnamese messages, `Alert`, `ConfirmMorph` for logout, `Badge`/`StatusDot`, `EmptyState`, `NotificationCenter` (derived from own contributions/reviews; local session read state), `ExpandableText`, toast feedback; sections remain stacked for `#saved` anchor access. Admin moderation/verification/reports UI was moved to `apps/admin`; web account only shows parent features.
  - Localized hardcoded English strings in used Arc components (stepper, filter toolbar, command palette, search field, dialog, chip group, toast stack, tabs, site footer, announcement bar, morph select, multi-select, badge, password field/strength, form field, expandable text, rating, copy button, breadcrumb, sortable table, notification center, bottom sheet). Verify when updating Arc: re-run CLI updates may overwrite these Vietnamese strings.
  - Not installed: Arc Pro items (paid license). Not used: demo-only `PageHeader`/`EmptyStates`, English passkey/OAuth `LoginCentered`/`SignupForm` blocks (would conflict with Better Auth email/password), `PhoneInput`, `ComparisonTable` (product-feature semantics do not fit content kinds truthfully), `CookieConsent` (only required auth session cookie; no optional trackers), OTP/2FA/magic-link (unsupported in backend).
- 2026-12-24 Impeccable pass across all routes/components: shared shell uses `--layout-nav-height` (72px) with mobile safe-area bottom nav; derived `*-strong` tokens give AA contrast for tinted badges without changing brand tokens; map page uses nav-token heights and mobile filter panel; knowledge/library and detail pages drop nested cards; account auth uses accessible sign-in/sign-up tabs; community wizard has progress bar, field error summary and keyboard coordinate picker; async mutations show pending/error/success states. Verification: `impeccable detect` clean, `just check` passes, Chromium screenshots at 390/768/1440 for home, knowledge, article, community, account, location detail.
- 2026-12-24 Map sidebar fit pass: desktop header is compact (20px H1, search label visually hidden but still the accessible name, below-search row of `Tìm cơ sở gần tôi` + `Bộ lọc` disclosure for distance/age/bounds); category chips stay visible; `Bộ lọc` badge counts active secondary filters; default bounds-sync chip removed so the results list fills remaining height with a thin themed scrollbar and stable gutter; `FilterToolbar` owns the single "Xóa tất cả" path; reset restores `syncBounds=true`; selecting a marker scrolls its card into view on desktop; `LocationCard` folds age into the meta row; legend is a compact horizontal strip; mobile filter sheet opens at a 0.64 detent; Header expands full nav labels/search/saved at `xl` instead of `lg` so the 1024px layout no longer clips. Verified `pnpm exec tsc --noEmit`, `pnpm build`, and Chromium at 390/768/1024/1280/1440 incl. desktop filter panel/select/chip filter/scroll/reset, mobile list and filter sheet.

<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Work Guidance

- Auto-deploy after verified web changes per root `AGENTS.md` Deploy rule (`just deploy`).
- Follow root `AGENTS.md` architecture principles and UI icon rule (Phosphor); note `lucide-react` is currently imported in existing components — do not add new icon families, migrate to Phosphor when touching components.
- App uses `#/*` import alias to `src/*` (see `package.json` `imports`); shared core modules come from `@diemtua/core/*`.

## Verification

- `cd apps/web && pnpm exec tsc --noEmit` (typecheck)
- `cd apps/web && pnpm build` (Vite + TanStack route generation)
- Visual checks per AGENTS design rules when UI changes (headless Chromium at 390/768/1024/1440px); clean up any headless browser you launch.

## Child DOX Index

No child AGENTS.md files; this doc owns everything under `apps/web/`.
