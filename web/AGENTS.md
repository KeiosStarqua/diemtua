# web

## Purpose

TanStack Start + React 19 + TypeScript + Tailwind CSS v4 web app for **Bản đồ hỗ trợ trẻ có nhu cầu đặc biệt** — a location-first platform for parents of children with ADHD / special needs (medical, assessment, special education). Deployed as Worker `diemtua-web` (see root `AGENTS.md`).

## Ownership

- `src/routes/` — TanStack file-based routes (`/`, `/knowledge`, `/locations/$locationId`, `/community`, `/account`, `/api/auth/$`)
- `src/components/` — app components (`Header`, `Footer`, `SupportMap`, `LocationPickerMap`, `LocationCard`, `ui.tsx`) and shadcn/ui primitives under `src/components/ui/`
- `src/lib/` — auth (`auth.ts`, `auth-client.ts`), demo localStorage store (`store.tsx`), categories, geo, map style
- `src/data/` — static knowledge articles and locations seed data
- `src/db/` — Drizzle D1 schema/client
- `cloudflare.config.ts`, `wrangler` bindings, `migrations/`, `web/README.md` design doc

## Local Contracts

Website is **location-first**, **not** a hospital portal or children's site.

- Language: Vietnamese (UI copy), warm/trustworthy/empathetic tone.
- Design style: Warm Minimalism; core pillars: Clarity, Trust, Empathy, Accessibility.
- Target: WCAG 2.2 AA. Never use color alone to distinguish map categories.
- Map-first (directory-first, content-second); see `web/README.md` for layout, map palette, navigation and content rules.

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
  --color-border: #D4DDD7;
  --color-text: #20312E;
  --color-text-secondary: #60736C;
  --color-medical: #356DA6;        /* Đơn vị y khoa */
  --color-assessment: #7957A8;     /* Đơn vị lượng giá */
  --color-special-education: #28785C; /* Giáo dục đặc biệt */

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
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px;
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
- UI components: shadcn/ui (Radix primitives, CVA, `cn`) under `src/components/ui/` — `button`, `card`, `badge`, `input`, `textarea`, `label`, `select`, `checkbox`, `radio-group`, `alert`, `toggle`, `separator`. Use these; legacy `.btn`/`.card`/`.input`/`.select`/`.textarea`/`.chip` CSS is removed. The separate `packages/ui` package (Base UI) is not yet consumed by `web`.
- Map: MapLibre GL JS with **https://openfreemap.org/** vector basemap (`https://tiles.openfreemap.org/styles/liberty`).
- Map worker: MapLibre v6 expects `setWorkerUrl()` under bundlers; both maps point to `${BASE_URL}maplibre-gl-worker.mjs`, so keep `public/maplibre-gl-worker.mjs` in sync with `node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs` on upgrades (without it the canvas silently stays blank).
- Auth & data: Better Auth + Drizzle ORM + Cloudflare D1 (`diemtua-db`) — auth and business data (saved locations, reviews, contributions, reports, verification overrides) persist via `/api/app/*` through Drizzle; `src/lib/store.tsx` no longer uses localStorage; `account.tsx` uses `authClient` (email/password sign-up/in/out). Static location/knowledge content remains in `src/data`. See root `AGENTS.md` and `src/{db,server}/AGENTS.md` for schema/migration rules and local inspection pitfalls.
- Recommended future stack (not yet installed): Storybook, next-intl.
- Demo/spec UI in the design doc is illustrative only, not live behavior; contrast and accessibility must be tested when built.
- Kiến thức section is titled **Kiến thức về đa dạng thần kinh**, headline **Hiểu và đồng hành cùng trẻ có nhu cầu đặc biệt** (`Header.tsx`: full label at lg+, short "Kiến thức" at md/mobile; `Footer.tsx`; `routes/knowledge/index.tsx`; `routes/knowledge/$slug.tsx` back link). `/knowledge` layout: `Cách đọc thư viện` legend beside the hero, category counts + result count, mobile horizontal filter strip, newest article featured, whole-card links, sorted by update date, duplicate kind/category labels hidden, `Tác giả:` prefix.
- 2026-12-24 Impeccable pass across all routes/components: shared shell uses `--layout-nav-height` (72px) with mobile safe-area bottom nav; derived `*-strong` tokens give AA contrast for tinted badges without changing brand tokens; map page uses nav-token heights and mobile filter panel; knowledge/library and detail pages drop nested cards; account auth uses accessible sign-in/sign-up tabs; community wizard has progress bar, field error summary and keyboard coordinate picker; async mutations show pending/error/success states. Verification: `impeccable detect` clean, `just check` passes, Chromium screenshots at 390/768/1440 for home, knowledge, article, community, account, location detail.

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
- App uses `#/*` import alias to `src/*` (see `package.json` `imports`).

## Verification

- `cd web && pnpm exec tsc --noEmit` (typecheck)
- `cd web && pnpm build` (Vite + TanStack route generation)
- Visual checks per AGENTS design rules when UI changes (headless Chromium at 390/768/1024/1440px); clean up any headless browser you launch.

## Child DOX Index

No child AGENTS.md files; this doc owns everything under `web/`.
