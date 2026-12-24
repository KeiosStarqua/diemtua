import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleNotch, LockKey } from "@phosphor-icons/react";
import { authClient } from "@diemtua/core/auth-client";
import type { Feedback } from "../lib/admin-context";
import {
  FeedbackBanner,
  INPUT_CLS,
  Panel,
  PRIMARY_BTN,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/account")({
  head: () => ({
    meta: [{ title: "Đổi mật khẩu · Quản trị Đồng Hành" }],
  }),
  component: AccountPage,
});

function passwordErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "INVALID_PASSWORD":
      return "Mật khẩu hiện tại không đúng.";
    case "PASSWORD_TOO_SHORT":
      return "Mật khẩu mới quá ngắn (tối thiểu 8 ký tự).";
    case "PASSWORD_TOO_LONG":
      return "Mật khẩu mới quá dài.";
    default:
      return error.message || "Không đổi được mật khẩu. Vui lòng thử lại.";
  }
}

function AccountPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFeedback(null);
    if (!currentPassword || !newPassword || !confirmPassword) {
      setFeedback({
        tone: "error",
        message: "Vui lòng nhập đầy đủ mật khẩu hiện tại, mật khẩu mới và xác nhận.",
      });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({
        tone: "error",
        message: "Mật khẩu mới cần ít nhất 8 ký tự.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        tone: "error",
        message: "Mật khẩu mới và xác nhận mật khẩu không khớp.",
      });
      return;
    }
    if (newPassword === currentPassword) {
      setFeedback({
        tone: "error",
        message: "Mật khẩu mới cần khác mật khẩu hiện tại.",
      });
      return;
    }
    setBusy(true);
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        setFeedback({ tone: "error", message: passwordErrorMessage(result.error) });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        tone: "success",
        message: "Đã đổi mật khẩu. Các phiên đăng nhập khác đã được đăng xuất.",
      });
    } catch {
      setFeedback({
        tone: "error",
        message: "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel
      id="password"
      title="Đổi mật khẩu"
      icon={LockKey}
      description="Sau khi đổi, các phiên đăng nhập khác của tài khoản này sẽ bị đăng xuất."
    >
      <form className="space-y-4" onSubmit={handleSubmit} aria-busy={busy}>
        <div className="max-w-[420px]">
          <label
            htmlFor="current-password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Mật khẩu hiện tại
          </label>
          <input
            id="current-password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            disabled={busy}
            className={INPUT_CLS}
          />
        </div>
        <div className="max-w-[420px]">
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Mật khẩu mới
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            disabled={busy}
            className={INPUT_CLS}
          />
          <p className="mt-1 mb-0 text-xs text-ink-muted">Tối thiểu 8 ký tự.</p>
        </div>
        <div className="max-w-[420px]">
          <label
            htmlFor="confirm-password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Xác nhận mật khẩu mới
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={busy}
            className={INPUT_CLS}
          />
        </div>

        <div className="max-w-[420px]">
          <FeedbackBanner feedback={feedback} />
        </div>

        <button type="submit" disabled={busy} className={PRIMARY_BTN}>
          {busy ? (
            <>
              <CircleNotch size={16} className="animate-spin" aria-hidden />
              Đang lưu…
            </>
          ) : (
            "Đổi mật khẩu"
          )}
        </button>
      </form>
    </Panel>
  );
}
