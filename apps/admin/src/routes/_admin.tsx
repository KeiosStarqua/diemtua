import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  CircleNotch,
  FileText,
  Flag,
  LockKey,
  MapPin,
  ShieldCheck,
  SignOut,
  SquaresFour,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react";
import { authClient, signInWithIdentifier } from "@diemtua/core/auth-client";
import type { AppState } from "@diemtua/core/lib/app-types";
import { AdminContext, type Feedback } from "../lib/admin-context";
import { fetchState } from "../lib/api";
import {
  FeedbackBanner,
  INPUT_CLS,
  PRIMARY_BTN,
  SECONDARY_BTN,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

const NAV_LINK = `${SECONDARY_BTN} no-underline hover:no-underline data-[status=active]:border-primary data-[status=active]:bg-primary-soft`;

function LoginForm({ onSignedIn }: { onSignedIn: () => Promise<void> }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!identifier.trim() || !password) {
      setError("Vui lòng nhập email hoặc tên đăng nhập và mật khẩu.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await signInWithIdentifier(identifier, password);
      if (result.error) {
        setError(result.error.message ?? "Không thể đăng nhập.");
        return;
      }
      setPassword("");
      await onSignedIn();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[560px] items-center px-4 py-10 sm:px-6">
      <section
        aria-labelledby="login-heading"
        className="w-full rounded-card border border-line bg-surface p-6 shadow-resting sm:p-8"
      >
        <span className="mb-3 inline-grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-primary">
          <ShieldCheck size={24} weight="fill" aria-hidden />
        </span>
        <h1
          id="login-heading"
          className="m-0 mb-2 text-[32px] leading-tight font-semibold text-ink"
        >
          Quản trị Đồng Hành
        </h1>
        <p className="m-0 text-base text-ink-soft">
          Đăng nhập bằng tài khoản quản trị viên để kiểm duyệt nội dung, xác minh địa
          điểm và xem báo cáo từ cộng đồng.
        </p>

        <form
          className="mt-6 space-y-4"
          onSubmit={handleSubmit}
          aria-busy={submitting}
        >
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Email hoặc tên đăng nhập
            </label>
            <input
              id="admin-email"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="quantri@vidu.com hoặc tên đăng nhập"
              disabled={submitting}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Mật khẩu
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mật khẩu của bạn"
              disabled={submitting}
              className={INPUT_CLS}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="m-0 flex items-start gap-2 rounded-btn border border-error/40 bg-error/10 px-3 py-2 text-sm text-error-strong"
            >
              <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`${PRIMARY_BTN} w-full`}
          >
            {submitting ? (
              <>
                <CircleNotch size={18} className="animate-spin" aria-hidden />
                Đang đăng nhập…
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>
        </form>

        <p className="mt-4 mb-0 text-xs text-ink-muted">
          Chỉ tài khoản quản trị viên mới truy cập được ứng dụng này. Tài khoản phụ
          huynh vui lòng dùng ứng dụng chính.
        </p>
      </section>
    </main>
  );
}

function AdminLayout() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const pathname = useRouterState({
    select: (routerState) => routerState.location.pathname,
  });

  const refresh = useCallback(async () => {
    try {
      setLoadError("");
      setState(await fetchState());
    } catch (error) {
      setLoadError(errorMessage(error, "Không tải được dữ liệu quản trị."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setFeedback(null);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLoadError("");
    try {
      const result = await authClient.signOut();
      if (result?.error) {
        throw new Error(result.error.message ?? "Không thể đăng xuất. Vui lòng thử lại.");
      }
      setFeedback(null);
      await refresh();
    } catch (error) {
      setLoadError(errorMessage(error, "Không thể đăng xuất. Vui lòng thử lại."));
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <p role="status" className="flex items-center gap-2 text-ink-soft">
          <CircleNotch size={20} className="animate-spin" aria-hidden />
          Đang tải dữ liệu quản trị…
        </p>
      </main>
    );
  }

  if (loadError && !state) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[560px] items-center px-4 py-10 sm:px-6">
        <section
          role="alert"
          className="w-full rounded-card border border-error/40 bg-error/10 p-6 text-error-strong"
        >
          <h1 className="m-0 mb-1 text-xl font-semibold">Không tải được dữ liệu</h1>
          <p className="m-0 mb-4 text-sm">{loadError}</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className={SECONDARY_BTN}
          >
            Thử lại
          </button>
        </section>
      </main>
    );
  }

  if (!state?.user) {
    return <LoginForm onSignedIn={refresh} />;
  }

  if (state.user.role !== "admin") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[560px] items-center px-4 py-10 sm:px-6">
        <section
          aria-labelledby="forbidden-heading"
          className="w-full rounded-card border border-line bg-surface p-6 shadow-resting sm:p-8"
        >
          <span className="mb-3 inline-grid h-12 w-12 place-items-center rounded-full bg-warning/10 text-warning-strong">
            <WarningCircle size={24} aria-hidden />
          </span>
          <h1
            id="forbidden-heading"
            className="m-0 mb-2 text-2xl font-semibold text-ink"
          >
            Không có quyền truy cập
          </h1>
          <p className="m-0 mb-6 text-sm text-ink-soft">
            Ứng dụng quản trị chỉ dành cho tài khoản quản trị viên. Bạn đang đăng nhập
            bằng {state.user.email || `@${state.user.username ?? ""}`}. Vui lòng đăng xuất và dùng tài khoản quản trị viên.
          </p>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
            className={SECONDARY_BTN}
          >
            {loggingOut ? (
              <>
                <CircleNotch size={16} className="animate-spin" aria-hidden />
                Đang đăng xuất…
              </>
            ) : (
              <>
                <SignOut size={16} aria-hidden />
                Đăng xuất
              </>
            )}
          </button>
          {loadError && (
            <p role="alert" className="mt-4 mb-0 text-sm text-error-strong">
              {loadError}
            </p>
          )}
        </section>
      </main>
    );
  }

  const user = state.user;
  const pendingCount = state.contributions.filter(
    (item) => item.status === "pending",
  ).length;

  return (
    <AdminContext.Provider value={{ state, user, refresh, setFeedback }}>
      <div className="min-h-dvh">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                  <ShieldCheck size={24} weight="fill" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="m-0 text-lg leading-tight font-bold text-ink">
                    Quản trị Đồng Hành
                  </p>
                  <p className="m-0 text-sm text-ink-soft">
                    Kiểm duyệt nội dung, xác minh địa điểm, báo cáo và người dùng
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="m-0 text-sm break-words text-ink-soft">
                  {user.name} · {user.email || (user.username ? `@${user.username}` : "")}
                </p>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className={SECONDARY_BTN}
                >
                  {loggingOut ? (
                    <>
                      <CircleNotch size={16} className="animate-spin" aria-hidden />
                      Đang đăng xuất…
                    </>
                  ) : (
                    <>
                      <SignOut size={16} aria-hidden />
                      Đăng xuất
                    </>
                  )}
                </button>
              </div>
            </div>

            <nav aria-label="Mục quản trị" className="flex flex-wrap gap-2 pb-4">
              <Link to="/" className={NAV_LINK}>
                <SquaresFour size={16} aria-hidden />
                Tổng quan
              </Link>
              <Link to="/moderation" className={NAV_LINK}>
                <FileText size={16} aria-hidden />
                Kiểm duyệt nội dung ({pendingCount})
              </Link>
              <Link to="/knowledge" className={NAV_LINK}>
                <BookOpen size={16} aria-hidden />
                Kiến thức ({state.articles.length})
              </Link>
              <Link to="/locations" className={NAV_LINK}>
                <MapPin size={16} aria-hidden />
                Địa điểm ({state.locations.length})
              </Link>
              <Link to="/verification" className={NAV_LINK}>
                <MapPin size={16} aria-hidden />
                Xác minh địa điểm ({state.locations.length})
              </Link>
              <Link to="/reports" className={NAV_LINK}>
                <Flag size={16} aria-hidden />
                Báo cáo thông tin sai ({state.reports.length})
              </Link>
              <Link to="/users" className={NAV_LINK}>
                <UsersThree size={16} aria-hidden />
                Người dùng ({state.users.length})
              </Link>
              <Link to="/account" className={NAV_LINK}>
                <LockKey size={16} aria-hidden />
                Đổi mật khẩu
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
          <FeedbackBanner feedback={feedback} />
          {loadError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-card border border-error/40 bg-error/10 px-4 py-3 text-sm text-error-strong"
            >
              <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
              <span>{loadError}</span>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </AdminContext.Provider>
  );
}
