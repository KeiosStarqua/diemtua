import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleNotch, ShieldCheck, UsersThree } from "@phosphor-icons/react";
import type { ManagedUser } from "@diemtua/core/lib/app-types";
import { formatDate } from "@diemtua/core/lib/geo";
import { useAdmin } from "../lib/admin-context";
import { setUserRole } from "../lib/api";
import {
  DANGER_BTN,
  Panel,
  PRIMARY_BTN,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/users")({
  head: () => ({
    meta: [{ title: "Người dùng · Quản trị Đồng Hành" }],
  }),
  component: UsersPage,
});

function UsersPage() {
  const { state, user: currentUser, refresh, setFeedback } = useAdmin();
  const [userBusy, setUserBusy] = useState<string | null>(null);

  async function handleUserRole(target: ManagedUser, role: "parent" | "admin") {
    if (userBusy) return;
    setUserBusy(target.id);
    setFeedback(null);
    try {
      await setUserRole(target.id, role);
      await refresh();
      setFeedback({
        tone: "success",
        message:
          role === "admin"
            ? `Đã cấp quyền quản trị cho ${target.email}.`
            : `Đã hạ ${target.email} xuống tài khoản phụ huynh.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          `Không cập nhật được vai trò của ${target.email}. Vui lòng thử lại.`,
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
      description="Cấp hoặc thu hồi quyền quản trị viên. Tài khoản của bạn không thể tự hạ quyền để tránh mất quyền truy cập."
    >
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
                return (
                  <tr key={account.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="m-0 font-medium break-words text-ink">
                        {account.name}
                      </p>
                      <p className="m-0 text-ink-soft break-words">{account.email}</p>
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
                      {isSelf ? (
                        <span className="text-xs text-ink-muted">
                          Không thể tự đổi vai trò
                        </span>
                      ) : account.role === "admin" ? (
                        <button
                          type="button"
                          onClick={() => void handleUserRole(account, "parent")}
                          disabled={userBusy !== null}
                          className={DANGER_BTN}
                          aria-label={`Hạ quyền quản trị của ${account.email}`}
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
                          disabled={userBusy !== null}
                          className={PRIMARY_BTN}
                          aria-label={`Cấp quyền quản trị cho ${account.email}`}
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
