import { Link, createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  FileText,
  Flag,
  LockKey,
  MapPin,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react";
import { useAdmin } from "../lib/admin-context";
import { Panel } from "../lib/ui";

export const Route = createFileRoute("/_admin/")({
  head: () => ({
    meta: [{ title: "Tổng quan · Quản trị Đồng Hành" }],
  }),
  component: DashboardPage,
});

const CARD_LINK =
  "flex items-start gap-3 rounded-card border border-line bg-surface p-5 no-underline shadow-resting transition-colors hover:border-primary hover:bg-primary-soft focus-visible:border-primary";

function DashboardPage() {
  const { state } = useAdmin();
  const pendingCount = state.contributions.filter(
    (item) => item.status === "pending",
  ).length;
  const adminCount = state.users.filter((user) => user.role === "admin").length;

  const cards = [
    {
      to: "/moderation",
      title: "Kiểm duyệt nội dung",
      value: `${pendingCount} chờ duyệt`,
      detail: `Tổng ${state.contributions.length} đề xuất từ cộng đồng`,
      Icon: FileText,
    },
    {
      to: "/knowledge",
      title: "Thư viện kiến thức",
      value: `${state.articles.length} bài viết`,
      detail: "Thêm, sửa hoặc xóa bài viết hiển thị công khai",
      Icon: BookOpen,
    },
    {
      to: "/locations",
      title: "Quản lý địa điểm",
      value: `${state.locations.length} địa điểm`,
      detail: "Thêm, sửa hoặc xóa địa điểm hiển thị trên bản đồ",
      Icon: MapPin,
    },
    {
      to: "/verification",
      title: "Xác minh địa điểm",
      value: `${state.locations.length} địa điểm`,
      detail: "Cập nhật trạng thái xác minh hiển thị trên bản đồ",
      Icon: MapPin,
    },
    {
      to: "/reports",
      title: "Báo cáo thông tin sai",
      value: `${state.reports.length} báo cáo`,
      detail: "Xem phản hồi về thông tin chưa chính xác",
      Icon: Flag,
    },
    {
      to: "/users",
      title: "Người dùng",
      value: `${state.users.length} tài khoản`,
      detail: `${adminCount} quản trị viên`,
      Icon: UsersThree,
    },
    {
      to: "/account",
      title: "Đổi mật khẩu",
      value: "Bảo mật tài khoản",
      detail: "Đổi mật khẩu và đăng xuất các phiên khác",
      Icon: LockKey,
    },
  ];

  return (
    <Panel
      id="dashboard"
      title="Tổng quan"
      icon={SquaresFour}
      description="Chọn mục cần xử lý. Mọi thay đổi được lưu vào cơ sở dữ liệu dùng chung."
    >
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, title, value, detail, Icon }) => (
          <li key={to}>
            <Link to={to} className={CARD_LINK}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                <Icon size={20} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-ink">{title}</span>
                <span className="block text-lg font-semibold text-primary">{value}</span>
                <span className="block text-sm text-ink-soft">{detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
