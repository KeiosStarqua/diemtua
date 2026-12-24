import { createFileRoute } from "@tanstack/react-router";
import { Flag } from "@phosphor-icons/react";
import { formatDate } from "@diemtua/core/lib/geo";
import { useAdmin } from "../lib/admin-context";
import { Panel } from "../lib/ui";

export const Route = createFileRoute("/_admin/reports")({
  head: () => ({
    meta: [{ title: "Báo cáo thông tin sai · Quản trị Đồng Hành" }],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { state } = useAdmin();

  return (
    <Panel
      id="reports"
      title="Báo cáo thông tin sai"
      icon={Flag}
      count={state.reports.length}
      description="Phản hồi từ cộng đồng về thông tin địa điểm chưa chính xác."
    >
      {state.reports.length === 0 ? (
        <p className="m-0 text-sm text-ink-soft">Chưa có báo cáo nào.</p>
      ) : (
        <div className="overflow-x-auto rounded-btn border border-line">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Danh sách báo cáo thông tin sai</caption>
            <thead className="bg-surface-muted text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Cơ sở
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Lý do
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Thời gian
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.reports.map((report) => (
                <tr key={report.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-ink">
                    {report.locationName}
                  </td>
                  <td className="px-4 py-3 text-ink">{report.reason}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                    {formatDate(report.submittedAt)}
                  </td>
                  <td className="max-w-[360px] px-4 py-3 break-words text-ink">
                    {report.details || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
