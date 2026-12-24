import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleNotch, MapPin } from "@phosphor-icons/react";
import { LOCATIONS } from "@diemtua/core/data/locations";
import { VERIFICATION, type VerificationStatus } from "@diemtua/core/lib/categories";
import { useAdmin } from "../lib/admin-context";
import { setVerification } from "../lib/api";
import { Panel, errorMessage } from "../lib/ui";

export const Route = createFileRoute("/_admin/verification")({
  head: () => ({
    meta: [{ title: "Xác minh địa điểm · Quản trị Đồng Hành" }],
  }),
  component: VerificationPage,
});

const VERIFICATION_STATUSES = Object.keys(VERIFICATION) as VerificationStatus[];

function VerificationPage() {
  const { state, refresh, setFeedback } = useAdmin();
  const [verificationBusy, setVerificationBusy] = useState<string | null>(null);

  async function handleVerification(
    locationId: string,
    locationName: string,
    status: VerificationStatus,
  ) {
    if (verificationBusy) return;
    setVerificationBusy(locationId);
    setFeedback(null);
    try {
      await setVerification(locationId, status);
      await refresh();
      setFeedback({
        tone: "success",
        message: `Đã cập nhật trạng thái xác minh cho ${locationName}: ${VERIFICATION[status].label}.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(
          error,
          `Không lưu được trạng thái xác minh cho ${locationName}. Vui lòng thử lại.`,
        ),
      });
    } finally {
      setVerificationBusy(null);
    }
  }

  return (
    <Panel
      id="verification"
      title="Xác minh địa điểm"
      icon={MapPin}
      count={LOCATIONS.length}
      description="Cập nhật trạng thái xác minh cho từng địa điểm. Thay đổi hiển thị trên bản đồ, thẻ cơ sở và trang chi tiết. “Đã xác minh” không đồng nghĩa chứng nhận chất lượng điều trị."
    >
      <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
        {LOCATIONS.map((location) => {
          const current =
            state.verificationOverrides[location.id] ?? location.verification;
          const busy = verificationBusy === location.id;
          return (
            <li key={location.id} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="m-0 text-sm font-semibold break-words text-ink">
                    {location.name}
                  </p>
                  <p className="m-0 text-xs text-ink-soft">{location.district}</p>
                </div>
                <div
                  className="flex flex-wrap items-center gap-2 sm:justify-end"
                  aria-busy={busy}
                >
                  <select
                    aria-label={`Trạng thái xác minh cho ${location.name}`}
                    value={current}
                    onChange={(event) =>
                      void handleVerification(
                        location.id,
                        location.name,
                        event.target.value as VerificationStatus,
                      )
                    }
                    disabled={verificationBusy !== null}
                    className="min-h-11 max-w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {VERIFICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {VERIFICATION[status].label}
                      </option>
                    ))}
                  </select>
                  {busy && (
                    <span
                      role="status"
                      className="flex items-center gap-1.5 text-xs text-ink-soft"
                    >
                      <CircleNotch size={14} className="animate-spin" aria-hidden />
                      Đang lưu…
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
