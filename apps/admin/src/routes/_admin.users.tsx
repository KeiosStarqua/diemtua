import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  CircleNotch,
  FloppyDisk,
  LockKey,
  PencilSimple,
  ShieldCheck,
  Trash,
  UserPlus,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import type { ManagedUser, UserRole } from "@diemtua/core/lib/app-types";
import { formatDate } from "@diemtua/core/lib/geo";
import { useAdmin } from "../lib/admin-context";
import { createUser, deleteUser, setUserRole, updateUser } from "../lib/api";
import {
  DANGER_BTN,
  INPUT_CLS,
  Panel,
  PRIMARY_BTN,
  SECONDARY_BTN,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/users")({
  head: () => ({
    meta: [{ title: "Người dùng · Quản trị Đồng Hành" }],
  }),
  component: UsersPage,
});

type UserFormValues = {
  name: string;
  username: string;
  email: string;
  password: string;
  passwordGenerated: boolean;
  role: UserRole;
};

type FormMode = { kind: "create" } | { kind: "edit"; user: ManagedUser };

const USERNAME_PATTERN = /^[A-Za-z0-9_.]{3,30}$/;

function generatePassword(length = 14) {
  const groups = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%&*",
  ];
  const all = groups.join("");
  const randomIndex = (size: number) =>
    crypto.getRandomValues(new Uint32Array(1))[0] % size;
  const chars = groups.map((group) => group[randomIndex(group.length)]);
  while (chars.length < length) {
    chars.push(all[randomIndex(all.length)]);
  }
  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1);
    [chars[index], chars[swapIndex]] = [chars[swapIndex], chars[index]];
  }
  return chars.join("");
}

function userLabel(account: Pick<ManagedUser, "email" | "username">) {
  return account.email || (account.username ? `@${account.username}` : "người dùng");
}

function UserForm({
  mode,
  isSelf,
  busy,
  onCancel,
  onSubmit,
}: {
  mode: FormMode;
  isSelf: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (values: UserFormValues) => Promise<void>;
}) {
  const { setFeedback } = useAdmin();
  const [name, setName] = useState(mode.kind === "edit" ? mode.user.name : "");
  const [username, setUsername] = useState(
    mode.kind === "edit" ? (mode.user.username ?? "") : "",
  );
  const [email, setEmail] = useState(mode.kind === "edit" ? mode.user.email : "");
  const [password, setPassword] = useState("");
  const [passwordGenerated, setPasswordGenerated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>(
    mode.kind === "edit" ? mode.user.role : "parent",
  );

  function handleGeneratePassword() {
    setPassword(generatePassword());
    setPasswordGenerated(true);
    setShowPassword(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFeedback(null);
    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setFeedback({ tone: "error", message: "Vui lòng nhập họ tên." });
      return;
    }
    if (!trimmedEmail && !trimmedUsername) {
      setFeedback({
        tone: "error",
        message: "Vui lòng nhập email hoặc tên đăng nhập.",
      });
      return;
    }
    if (trimmedUsername && !USERNAME_PATTERN.test(trimmedUsername)) {
      setFeedback({
        tone: "error",
        message:
          "Tên đăng nhập gồm 3–30 ký tự: chữ, số, dấu chấm hoặc gạch dưới.",
      });
      return;
    }
    if (mode.kind === "create" && password.length < 8) {
      setFeedback({
        tone: "error",
        message: "Mật khẩu cần ít nhất 8 ký tự.",
      });
      return;
    }
    if (mode.kind === "edit" && password && password.length < 8) {
      setFeedback({
        tone: "error",
        message: "Mật khẩu mới cần ít nhất 8 ký tự.",
      });
      return;
    }
    await onSubmit({
      name: trimmedName,
      username: trimmedUsername,
      email: trimmedEmail,
      password,
      passwordGenerated,
      role,
    });
  }

  return (
    <section
      aria-labelledby="user-form-heading"
      className="rounded-card border border-line bg-surface-muted p-4 sm:p-5"
    >
      <h2
        id="user-form-heading"
        className="m-0 mb-4 flex items-center gap-2 text-base font-semibold text-ink"
      >
        {mode.kind === "create" ? (
          <UserPlus size={18} className="text-primary" aria-hidden />
        ) : (
          <PencilSimple size={18} className="text-primary" aria-hidden />
        )}
        {mode.kind === "create"
          ? "Thêm người dùng"
          : `Sửa ${userLabel(mode.user)}`}
      </h2>
      <form className="space-y-4" onSubmit={handleSubmit} aria-busy={busy}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="user-name"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Họ tên
            </label>
            <input
              id="user-name"
              type="text"
              required
              maxLength={200}
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={busy}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label
              htmlFor="user-username"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Tên đăng nhập
            </label>
            <input
              id="user-username"
              type="text"
              maxLength={30}
              autoComplete="off"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={busy}
              className={INPUT_CLS}
            />
            <p className="mt-1 mb-0 text-xs text-ink-muted">
              3–30 ký tự: chữ, số, dấu chấm hoặc gạch dưới.
            </p>
          </div>
          <div>
            <label
              htmlFor="user-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Email
            </label>
            <input
              id="user-email"
              type="email"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
              className={INPUT_CLS}
            />
            <p className="mt-1 mb-0 text-xs text-ink-muted">
              Có thể bỏ trống nếu nhập tên đăng nhập.
            </p>
          </div>
          <div>
            <label
              htmlFor="user-role"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Vai trò
            </label>
            <select
              id="user-role"
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
              disabled={busy || (mode.kind === "edit" && isSelf)}
              className={INPUT_CLS}
            >
              <option value="parent">Phụ huynh</option>
              <option value="admin">Quản trị viên</option>
            </select>
            {mode.kind === "edit" && isSelf && (
              <p className="mt-1 mb-0 text-xs text-ink-muted">
                Không thể tự đổi vai trò của mình.
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            {mode.kind === "edit" && isSelf ? (
              <p className="m-0 text-sm text-ink-soft">
                Đổi mật khẩu của bạn tại{" "}
                <Link to="/account" className="font-medium text-primary underline">
                  trang Đổi mật khẩu
                </Link>
                .
              </p>
            ) : (
              <>
                <label
                  htmlFor="user-password"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  {mode.kind === "create" ? "Mật khẩu" : "Mật khẩu mới (tùy chọn)"}
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="user-password"
                    type={showPassword ? "text" : "password"}
                    required={mode.kind === "create"}
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setPasswordGenerated(false);
                    }}
                    disabled={busy}
                    className={`${INPUT_CLS} min-w-0 flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    disabled={busy}
                    className={SECONDARY_BTN}
                  >
                    <LockKey size={16} aria-hidden />
                    Tạo mật khẩu
                  </button>
                </div>
                <p className="mt-1 mb-0 text-xs text-ink-muted">
                  {passwordGenerated
                    ? "Đã tạo mật khẩu — sao chép lại trước khi lưu."
                    : mode.kind === "create"
                      ? "Tối thiểu 8 ký tự. Nhấn “Tạo mật khẩu” để sinh mật khẩu ngẫu nhiên."
                      : "Để trống nếu không đổi. Đổi mật khẩu sẽ đăng xuất các phiên của người dùng này."}
                </p>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={PRIMARY_BTN}>
            {busy ? (
              <>
                <CircleNotch size={16} className="animate-spin" aria-hidden />
                Đang lưu…
              </>
            ) : (
              <>
                {mode.kind === "create" ? (
                  <UserPlus size={16} aria-hidden />
                ) : (
                  <FloppyDisk size={16} aria-hidden />
                )}
                {mode.kind === "create" ? "Tạo tài khoản" : "Lưu thay đổi"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className={SECONDARY_BTN}
          >
            <X size={16} aria-hidden />
            Hủy
          </button>
        </div>
      </form>
    </section>
  );
}

function UsersPage() {
  const { state, user: currentUser, refresh, setFeedback } = useAdmin();
  const [userBusy, setUserBusy] = useState<string | null>(null);
  const [formBusy, setFormBusy] = useState(false);
  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  async function handleUserRole(target: ManagedUser, role: UserRole) {
    if (userBusy) return;
    const label = userLabel(target);
    setUserBusy(target.id);
    setFeedback(null);
    try {
      await setUserRole(target.id, role);
      await refresh();
      setFeedback({
        tone: "success",
        message:
          role === "admin"
            ? `Đã cấp quyền quản trị cho ${label}.`
            : `Đã hạ ${label} xuống tài khoản phụ huynh.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          `Không cập nhật được vai trò của ${label}. Vui lòng thử lại.`,
        ),
      });
    } finally {
      setUserBusy(null);
    }
  }

  async function handleSaveUser(values: UserFormValues) {
    if (!formMode || formBusy) return;
    const label =
      values.email || (values.username ? `@${values.username}` : "người dùng");
    setFormBusy(true);
    setFeedback(null);
    try {
      if (formMode.kind === "edit") {
        await updateUser(formMode.user.id, {
          name: values.name,
          email: values.email,
          username: values.username,
          role: values.role,
          password: values.password || undefined,
        });
        setFeedback({
          tone: "success",
          message: `Đã cập nhật tài khoản ${label}.`,
        });
      } else {
        await createUser({
          name: values.name,
          email: values.email,
          username: values.username,
          password: values.password,
          role: values.role,
        });
        setFeedback({
          tone: "success",
          message: `Đã tạo tài khoản ${label}.${
            values.passwordGenerated ? ` Mật khẩu: ${values.password}` : ""
          }`,
        });
      }
      await refresh();
      setFormMode(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          formMode.kind === "create"
            ? "Không tạo được tài khoản. Vui lòng thử lại."
            : "Không cập nhật được tài khoản. Vui lòng thử lại.",
        ),
      });
    } finally {
      setFormBusy(false);
    }
  }

  async function handleDeleteUser(target: ManagedUser) {
    if (userBusy) return;
    const label = userLabel(target);
    setUserBusy(target.id);
    setFeedback(null);
    try {
      await deleteUser(target.id);
      await refresh();
      setDeleteConfirmId(null);
      if (formMode?.kind === "edit" && formMode.user.id === target.id) {
        setFormMode(null);
      }
      setFeedback({
        tone: "success",
        message: `Đã xóa tài khoản ${label}.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          `Không xóa được tài khoản ${label}. Vui lòng thử lại.`,
        ),
      });
    } finally {
      setUserBusy(null);
    }
  }

  return (
    <Panel
      id="users"
      title="Người dùng"
      icon={UsersThree}
      count={state.users.length}
      description="Tạo, sửa, phân quyền hoặc xóa tài khoản. Bạn không thể tự hạ quyền hoặc tự xóa tài khoản của mình."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 max-w-prose text-sm text-ink-soft">
          Thay đổi thông tin, mật khẩu và vai trò được lưu ngay vào cơ sở dữ liệu.
        </p>
        <button
          type="button"
          onClick={() => {
            setDeleteConfirmId(null);
            setFormMode({ kind: "create" });
          }}
          disabled={formBusy}
          className={PRIMARY_BTN}
          aria-expanded={formMode?.kind === "create"}
        >
          <UserPlus size={16} aria-hidden />
          Thêm người dùng
        </button>
      </div>

      {formMode && (
        <div className="mb-5">
          <UserForm
            key={formMode.kind === "edit" ? formMode.user.id : "create"}
            mode={formMode}
            isSelf={formMode.kind === "edit" && formMode.user.id === currentUser.id}
            busy={formBusy}
            onCancel={() => setFormMode(null)}
            onSubmit={handleSaveUser}
          />
        </div>
      )}

      {state.users.length === 0 ? (
        <p className="m-0 text-sm text-ink-soft">Chưa có người dùng nào.</p>
      ) : (
        <div className="overflow-x-auto rounded-btn border border-line">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Danh sách người dùng</caption>
            <thead className="bg-surface-muted text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Người dùng
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Vai trò
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Ngày tạo
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.users.map((account) => {
                const isSelf = account.id === currentUser.id;
                const busy = userBusy === account.id;
                const confirmingDelete = deleteConfirmId === account.id;
                const label = userLabel(account);
                return (
                  <tr key={account.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="m-0 font-medium break-words text-ink">
                        {account.name}
                      </p>
                      {account.username && (
                        <p className="m-0 text-ink-soft break-words">
                          @{account.username}
                        </p>
                      )}
                      {account.email && (
                        <p className="m-0 text-ink-soft break-words">{account.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink">
                      {account.role === "admin" ? "Quản trị viên" : "Phụ huynh"}
                      {isSelf && (
                        <span className="ml-1 text-xs text-ink-muted">(bạn)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                      {formatDate(account.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {confirmingDelete ? (
                        <div className="min-w-[220px] rounded-btn border border-error/40 bg-error/10 p-3">
                          <p className="m-0 mb-2 text-xs text-error-strong">
                            Xóa vĩnh viễn tài khoản này và dữ liệu của họ (đánh giá,
                            đề xuất, địa điểm đã lưu)?
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(account)}
                              disabled={userBusy !== null}
                              className={DANGER_BTN}
                              aria-label={`Xác nhận xóa ${label}`}
                            >
                              {busy ? (
                                <CircleNotch
                                  size={16}
                                  className="animate-spin"
                                  aria-hidden
                                />
                              ) : (
                                <Trash size={16} aria-hidden />
                              )}
                              Xóa tài khoản
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              disabled={busy}
                              className={SECONDARY_BTN}
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-start gap-2">
                          {isSelf ? (
                            <span className="self-center text-xs text-ink-muted">
                              Không thể tự đổi vai trò
                            </span>
                          ) : account.role === "admin" ? (
                            <button
                              type="button"
                              onClick={() => void handleUserRole(account, "parent")}
                              disabled={userBusy !== null || formBusy}
                              className={DANGER_BTN}
                              aria-label={`Hạ quyền quản trị của ${label}`}
                            >
                              {busy ? (
                                <CircleNotch
                                  size={16}
                                  className="animate-spin"
                                  aria-hidden
                                />
                              ) : (
                                <ShieldCheck size={16} aria-hidden />
                              )}
                              Hạ quyền
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleUserRole(account, "admin")}
                              disabled={userBusy !== null || formBusy}
                              className={PRIMARY_BTN}
                              aria-label={`Cấp quyền quản trị cho ${label}`}
                            >
                              {busy ? (
                                <CircleNotch
                                  size={16}
                                  className="animate-spin"
                                  aria-hidden
                                />
                              ) : (
                                <ShieldCheck size={16} aria-hidden />
                              )}
                              Cấp quyền quản trị
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteConfirmId(null);
                              setFormMode({ kind: "edit", user: account });
                            }}
                            disabled={userBusy !== null || formBusy}
                            className={SECONDARY_BTN}
                            aria-label={`Sửa ${label}`}
                          >
                            <PencilSimple size={16} aria-hidden />
                            Sửa
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormMode(null);
                                setDeleteConfirmId(account.id);
                              }}
                              disabled={userBusy !== null || formBusy}
                              className={DANGER_BTN}
                              aria-label={`Xóa ${label}`}
                            >
                              <Trash size={16} aria-hidden />
                              Xóa
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
