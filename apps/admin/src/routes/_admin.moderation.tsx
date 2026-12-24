import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle,
  CircleNotch,
  FileText,
  XCircle,
} from "@phosphor-icons/react";
import type { Contribution } from "@diemtua/core/lib/app-types";
import { CATEGORIES } from "@diemtua/core/lib/categories";
import { formatDate } from "@diemtua/core/lib/geo";
import { useAdmin } from "../lib/admin-context";
import { moderateContribution } from "../lib/api";
import {
  DANGER_BTN,
  Panel,
  PRIMARY_BTN,
  SECONDARY_BTN,
  StatusBadge,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/moderation")({
  head: () => ({
    meta: [{ title: "Kiểm duyệt nội dung · Quản trị Đồng Hành" }],
  }),
  component: ModerationPage,
});

function ModerationPage() {
  const { state, refresh, setFeedback } = useAdmin();
  const [confirming, setConfirming] = useState<{
    id: string;
    status: "approved" | "rejected";
  } | null>(null);
  const [moderationBusy, setModerationBusy] = useState<string | null>(null);

  const pendingCount = state.contributions.filter(
    (item) => item.status === "pending",
  ).length;
  const sortedContributions = [...state.contributions].sort(
    (a, b) => Number(a.status !== "pending") - Number(b.status !== "pending"),
  );

  async function handleModerate(
    item: Contribution,
    status: "approved" | "rejected",
  ) {
    if (moderationBusy) return;
    const key = `${item.id}:${status}`;
    setModerationBusy(key);
    setFeedback(null);
    try {
      await moderateContribution(item.id, status);
      await refresh();
      setConfirming(null);
      setFeedback({
        tone: "success",
        message:
          status === "approved"
            ? `Đã duyệt và công bố đề xuất “${item.name}”.`
            : `Đã từ chối đề xuất “${item.name}”.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          "Không cập nhật được trạng thái đề xuất. Vui lòng thử lại.",
        ),
      });
    } finally {
      setModerationBusy(null);
    }
  }

  return (
    <Panel
      id="moderation"
      title="Kiểm duyệt nội dung"
      icon={FileText}
      count={`${pendingCount} chờ duyệt / ${state.contributions.length}`}
      description="Duyệt hoặc từ chối đề xuất địa điểm từ cộng đồng. “Đã xác minh” không đồng nghĩa chứng nhận chất lượng điều trị."
    >
      {sortedContributions.length === 0 ? (
        <p className="m-0 text-sm text-ink-soft">Chưa có đề xuất nào.</p>
      ) : (
        <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
          {sortedContributions.map((item) => (
            <li key={item.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="m-0 min-w-0 text-base font-semibold break-words text-ink">
                  {item.name}
                </h2>
                <StatusBadge status={item.status} />
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {item.categories.map((category) => (
                  <span
                    key={category}
                    className="rounded-pill border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink"
                  >
                    {CATEGORIES[category].label}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 mb-0 text-sm break-words text-ink">
                {item.address} · {item.phone}
              </p>
              <p className="mt-0.5 mb-0 text-sm break-words text-ink-soft">
                Nguồn: {item.source} · Gửi bởi {item.submittedBy} ngày{" "}
                {formatDate(item.submittedAt)}
              </p>

              {item.status === "pending" && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {confirming?.id === item.id ? (
                    <>
                      <span className="text-sm text-ink-soft">
                        Xác nhận{" "}
                        {confirming.status === "approved"
                          ? "duyệt và công bố"
                          : "từ chối"}
                        ?
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleModerate(item, confirming.status)}
                        disabled={moderationBusy !== null}
                        className={
                          confirming.status === "approved" ? PRIMARY_BTN : DANGER_BTN
                        }
                      >
                        {moderationBusy ? (
                          <CircleNotch size={16} className="animate-spin" aria-hidden />
                        ) : confirming.status === "approved" ? (
                          <CheckCircle size={16} aria-hidden />
                        ) : (
                          <XCircle size={16} aria-hidden />
                        )}
                        {confirming.status === "approved"
                          ? "Xác nhận duyệt và công bố"
                          : "Xác nhận từ chối"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(null)}
                        disabled={moderationBusy !== null}
                        className={SECONDARY_BTN}
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirming({ id: item.id, status: "approved" })
                        }
                        disabled={moderationBusy !== null}
                        className={PRIMARY_BTN}
                      >
                        <CheckCircle size={16} aria-hidden />
                        Duyệt và công bố
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirming({ id: item.id, status: "rejected" })
                        }
                        disabled={moderationBusy !== null}
                        className={DANGER_BTN}
                      >
                        <XCircle size={16} aria-hidden />
                        Từ chối
                      </button>
                    </>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
