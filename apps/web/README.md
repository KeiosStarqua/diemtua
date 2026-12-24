# Bản đồ hỗ trợ trẻ có nhu cầu đặc biệt

Nền tảng **tìm kiếm, định hướng và kết nối phụ huynh với các đơn vị hỗ trợ trẻ**, đặc biệt là trẻ ADHD và trẻ có nhu cầu đặc biệt.

- **Design style:** Warm Minimalism
- **Primary audience:** Phụ huynh có trẻ ADHD và trẻ có nhu cầu đặc biệt
- **Core experience:** Location-first
- **Brand personality:** Ấm áp, đáng tin cậy, đồng cảm
- **Language:** Gần gũi, dễ hiểu, không phán xét
- **Accessibility:** Hướng tới WCAG 2.2 AA
- **Design philosophy:** Clarity, Trust, Empathy, Accessibility

**Thông điệp thương hiệu đề xuất:** Đồng hành cùng cha mẹ, mở thêm cơ hội cho con.

Không nên tạo cảm giác như một cổng thông tin bệnh viện hoặc một website dành cho trẻ em.

## Getting Started

```bash
cd apps/web
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
```

Stack hiện tại: TanStack Start + React 19 + TypeScript + Tailwind CSS v4 (pnpm) trong monorepo (`apps/web`, `apps/admin`, `packages/core`). Routing kiểu file-based trong `apps/web/src/routes`, layout gốc ở `apps/web/src/routes/__root.tsx`. Server functions/API routes dùng `createServerFn` / route `server.handlers`.

Xem [`AGENTS.md`](./AGENTS.md) cho quy ước làm việc của agent.

---

## Design System

### 1. Information Architecture

Website có ba nhánh chính:

| Nhánh | Nội dung |
| --- | --- |
| **Trang chủ** | Tìm kiếm sự hỗ trợ phù hợp cho con |
| **Bản đồ hỗ trợ** | Đơn vị y khoa · Đơn vị lượng giá · Giáo dục đặc biệt · Chi tiết cơ sở |
| **Kiến thức về đa dạng thần kinh** | Tìm hiểu ADHD · Nghiên cứu khoa học · Hướng dẫn phụ huynh · Thư viện tài liệu |
| **Cộng đồng** | Đánh giá cơ sở · Chia sẻ trải nghiệm · Đề xuất địa điểm · Báo cáo thông tin sai |

**Tài khoản phụ huynh:** Đăng nhập · Địa điểm đã lưu · Đánh giá của tôi · Đóng góp của tôi.

### 2. Color System

Phong cách màu xanh thiên nhiên kết hợp nền trắng kem, tạo cảm giác bình tĩnh và thân thiện.

**Brand colors**

| Token | Hex | Dùng cho |
| --- | --- | --- |
| Primary | `#176B60` | Hành động chính |
| Primary Dark | `#124C44` | Hover, tiêu đề |
| Primary Light | `#E7F3EF` | Nền nổi bật |
| Background | `#F7F8F5` | Nền website |
| Surface | `#FFFFFF` | Card, modal |
| Text | `#20312E` | Nội dung chính |
| Text secondary | `#60736C` | Nội dung phụ |
| Border | `#D4DDD7` | Viền |

**Semantic colors:** Success `#24764B` · Warning `#A36A17` · Error `#B84646` · Information `#285D91`.

**Map category colors** — hệ thống màu quan trọng nhất cho trải nghiệm bản đồ:

| Loại hình | Hex |
| --- | --- |
| Đơn vị y khoa (Medical services) | `#356DA6` |
| Đơn vị lượng giá (Assessment services) | `#7957A8` |
| Cơ sở giáo dục đặc biệt (Special education) | `#28785C` |

Bản đồ dùng **desaturated light map style**: nền nhẹ, ít chi tiết gây nhiễu để các địa điểm hỗ trợ nổi bật. Token bản đồ: background `#F2F4F0` · water `#DCE6EC` · road `#FFFFFF` · park `#E3ECE4` · label `#5C6F68`.

Một cơ sở có thể cung cấp nhiều loại dịch vụ. Marker, bộ lọc và thẻ thông tin cần hỗ trợ điều này. Không sử dụng màu sắc làm phương tiện phân biệt duy nhất.

### 3. Typography

Font chính: **Be Vietnam Pro** (fallback: Inter, sans-serif).

| Token | Size | Weight | Line height |
| --- | --- | --- | --- |
| Display | 40px | 700 | 1.2 |
| H1 | 32px | 600 | 1.3 |
| H2 | 24px | 600 | 1.4 |
| H3 | 20px | 600 | 1.4 |
| Body | 16px | 400 | 1.6 |
| Small | 14px | 400 | 1.5 |
| Label | 14px | 500 | 1.5 |

### 4. Spacing & Layout

Spacing theo bội số của 4px: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64px.

| Token | Giá trị |
| --- | --- |
| Card radius | 12px |
| Button radius | 8px |
| Input radius | 8px |
| Modal radius | 16px |
| Border width | 1px |
| Button height | 44–48px |
| Icon size | 20–24px |
| Desktop grid | 12 columns |
| Tablet grid | 8 columns |
| Mobile grid | 4 columns |
| Max content width | 1440px |
| Global navigation height | 72px |
| Location sidebar width | 380–440px |
| Location detail panel width | 420–480px |
| Main viewport height | 100% màn hình (`100dvh`) |
| Map controls | Floating panel |

### 5. Core UI Components

- **Buttons:** Tìm cơ sở gần tôi (primary) · Đề xuất địa điểm mới · Lưu địa điểm · Xem thêm thông tin.
- **Search & Filters:** Y khoa / Lượng giá / Giáo dục đặc biệt · Khoảng cách (Tất cả) · Độ tuổi hỗ trợ (Tất cả độ tuổi).
- **Location Card:** ảnh minh họa, danh tính cơ sở đã xác minh, loại hình, tên trung tâm, điểm đánh giá (4.8 · 24 đánh giá), khoảng cách & địa chỉ, giờ làm việc, nhãn nhu cầu/dịch vụ (ADHD, Can thiệp giáo dục, Ngôn ngữ trị liệu), nút Xem chi tiết, Chỉ đường. Dữ liệu trong thiết kế minh họa là giả định.

### 6. Map-first Layout

- **Desktop:** directory sidebar bên trái (380–440px), bản đồ tương tác chiếm toàn bộ phần còn lại, detail panel (420–480px); không dùng hero banner lớn; tìm kiếm theo tên cơ sở, dịch vụ, khu vực; đồng bộ kết quả danh sách với vùng bản đồ đang hiển thị; có chế độ tìm theo vị trí hiện tại.
- **Mobile:** bản đồ toàn màn hình + draggable bottom sheet danh sách, chuyển đổi Map View / List View; bottom navigation: Bản đồ, Kiến thức, Cộng đồng, Tài khoản.

### 7. Location Detail Page

Các nhóm thông tin: **Overview** (tên, hình ảnh, loại hình) · **Services** · **Eligibility** (nhóm tuổi, nhu cầu hỗ trợ) · **Professionals** (chuyên môn nhân sự nếu có) · **Pricing** (chi phí/khoảng giá tham khảo nếu công bố) · **Contact** · **Opening hours** · **Reviews** · **Verification** (nguồn và thời điểm xác minh) · **Report**.

Nút hành động chính: **Liên hệ cơ sở** và **Chỉ đường**.

### 8. Parent Review System

- Biểu mẫu chia sẻ trải nghiệm chấm: Chất lượng dịch vụ, Giao tiếp với phụ huynh, Môi trường dành cho trẻ, Minh bạch chi phí, Trải nghiệm tổng thể; có ô trải nghiệm tự do và tuỳ chọn "Không công khai tên của tôi".
- Không chia sẻ tên, hình ảnh, hồ sơ y tế hoặc thông tin nhận dạng trẻ.
- Đánh giá cần được kiểm duyệt và cơ sở có quyền phản hồi. Điểm đánh giá của phụ huynh không được trình bày như bằng chứng về hiệu quả điều trị.

### 9. ADHD Research & Knowledge

Mỗi bài viết cần hiển thị:

- Tác giả và người thẩm định chuyên môn (nếu có).
- Ngày xuất bản, ngày cập nhật.
- Nguồn tham khảo.
- Phân biệt nghiên cứu khoa học, hướng dẫn chuyên môn và trải nghiệm cá nhân.
- Ngôn ngữ phổ thông, giải thích thuật ngữ chuyên ngành.

### 10. User Authentication & Contribution

Không yêu cầu đăng nhập để xem bản đồ hoặc đọc kiến thức.

| Tính năng | Khách | Phụ huynh đăng nhập | Admin |
| --- | --- | --- | --- |
| Xem bản đồ | ✓ | ✓ | ✓ |
| Đọc kiến thức | ✓ | ✓ | ✓ |
| Xem đánh giá | ✓ | ✓ | ✓ |
| Lưu địa điểm | — | ✓ | ✓ |
| Viết đánh giá | — | ✓ | ✓ |
| Đề xuất cơ sở | — | ✓ | ✓ |
| Báo cáo thông tin sai | ✓ | ✓ | ✓ |
| Kiểm duyệt nội dung | — | — | ✓ |
| Xác minh địa điểm | — | — | ✓ |

Quy trình đóng góp địa điểm mới: (1) nhập tên và loại hình cơ sở → (2) chọn vị trí trên bản đồ và nhập địa chỉ → (3) cung cấp liên hệ, dịch vụ, nguồn thông tin → (4) gửi để kiểm duyệt → (5) quản trị viên kiểm tra → (6) công bố trên bản đồ.

### 11. Trust & Safety

| Nhãn | Ý nghĩa |
| --- | --- |
| Đã xác minh | Danh tính hoặc hoạt động của cơ sở đã được kiểm tra theo tiêu chí công bố |
| Chưa xác minh | Thông tin do cộng đồng đóng góp, chưa được kiểm tra đầy đủ |
| Cần cập nhật | Thông tin có thể đã thay đổi |

Không dùng nhãn "Đã xác minh" để ngụ ý website chứng nhận chất lượng điều trị. Không yêu cầu phụ huynh cung cấp hồ sơ chẩn đoán hoặc dữ liệu sức khỏe của trẻ để dùng các tính năng thông thường.

### 12. Design Tokens

```css
:root {
  /* Brand */
  --color-primary: #176B60;
  --color-primary-hover: #124C44;
  --color-primary-soft: #E7F3EF;

  /* Surface */
  --color-background: #F7F8F5;
  --color-surface: #FFFFFF;
  --color-surface-muted: #EEF2EE;
  --color-border: #D4DDD7;
  --color-border-subtle: #E4EAE6;
  --color-border-strong: #B9C8C1;

  /* Text */
  --color-text: #20312E;
  --color-text-secondary: #60736C;
  --color-text-muted: #52655F;
  --color-focus: #176B60;
  --color-overlay: rgb(18 30 28 / 0.44);

  /* Map categories */
  --color-medical: #356DA6;
  --color-assessment: #7957A8;
  --color-special-education: #28785C;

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

  /* Semantic */
  --color-success: #24764B;
  --color-warning: #A36A17;
  --color-error: #B84646;
  --color-info: #285D91;

  /* AA strong text on tinted surfaces (>= 6:1 on --color-surface) */
  --color-success-strong: #1C5D3A;
  --color-warning-strong: #7C4F0E;
  --color-error-strong: #963838;
  --color-info-strong: #1F4F7A;
  --color-medical-strong: #306295;
  --color-assessment-strong: #6D4E97;
  --color-special-strong: #246C53;

  /* Typography */
  --font-sans: "Be Vietnam Pro", Inter, sans-serif;
  --font-size-base: 16px;

  /* Elevation, focus, motion */
  --elevation-resting: 0 1px 2px rgb(32 49 46 / 0.06);
  --elevation-raised: 0 8px 24px -10px rgb(32 49 46 / 0.18), 0 1px 3px rgb(32 49 46 / 0.06);
  --elevation-floating: 0 18px 40px -12px rgb(32 49 46 / 0.24), 0 2px 8px rgb(32 49 46 / 0.08);
  --focus-width: 3px;
  --focus-offset: 2px;
  --motion-duration-instant: 80ms;
  --motion-duration-fast: 140ms;
  --motion-duration-standard: 180ms;
  --motion-duration-considered: 280ms;
  --motion-ease-enter: cubic-bezier(0.16, 1, 0.3, 1);
  --motion-ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
  --motion-ease-exit: cubic-bezier(0.7, 0, 0.84, 0);
  --motion-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  /* Radius + control sizes (44–48px primary touch targets) */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-btn: 8px;
  --radius-card: 12px;
  --radius-modal: 16px;
  --radius-pill: 9999px;
  --control-size-sm: 36px;
  --control-size-md: 44px;
  --control-size-lg: 48px;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
}
```

### 13. Recommended Frontend Stack

Stack hiện tại mới là scaffold TanStack Start; các mục dưới đây là đề xuất cho phát triển open-source:

| Thành phần | Công nghệ đề xuất |
| --- | --- |
| Frontend | Next.js + TypeScript (hiện tại: TanStack Start) |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Map Engine | MapLibre GL JS |
| Map Data | OpenStreetMap |
| Icons | Lucide |
| Design System Documentation | Storybook |
| Database | PostgreSQL + PostGIS |
| Authentication | Better Auth |
| Internationalization | next-intl |

### 14. Design Principles

- **Map first:** Phụ huynh đến website để tìm được sự hỗ trợ, không phải để đọc quảng cáo.
- **Trust first:** Luôn minh bạch nguồn gốc và trạng thái xác minh thông tin.
- **Privacy first:** Bảo vệ thông tin của trẻ và gia đình.
- **Accessibility first:** Chữ dễ đọc, tương phản tốt, thao tác đơn giản.
- **Community driven:** Phụ huynh có thể cùng nhau xây dựng và cải thiện dữ liệu.
- **Evidence based:** Phân biệt kiến thức khoa học với ý kiến cá nhân.

Mục tiêu trải nghiệm: khi phụ huynh mở website lần đầu, họ cảm thấy **mình không đơn độc và có thể tìm được nơi phù hợp để bắt đầu.**

> Lưu ý: giao diện/design system trên là minh họa; độ tương phản và khả năng tiếp cận cần được kiểm thử khi triển khai. `apps/web/src/styles.css` đã dùng các token trên (và import `@diemtua/design-tokens`); `apps/web/src/arc-theme.css` ánh xạ thêm token của uiarc.dev Arc v2 về cùng bảng màu/nền/bo góc/elevation/focus tiếng Việt.
