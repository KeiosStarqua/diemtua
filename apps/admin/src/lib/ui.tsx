import type { ReactNode } from "react";
import {
  CheckCircle,
  Clock,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react";
import type { Contribution } from "@diemtua/core/lib/app-types";
import type { Feedback } from "./admin-context";

export const PRIMARY_BTN =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-primary bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60";
export const SECONDARY_BTN =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-line bg-surface px-4 text-sm font-medium text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-60";
export const DANGER_BTN =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-error/60 bg-surface px-4 text-sm font-medium text-error-strong hover:bg-error/10 disabled:cursor-not-allowed disabled:opacity-60";
export const INPUT_CLS =
  "min-h-11 w-full rounded-btn border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-60";

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error &&
    error.message &&
    !/failed to fetch/i.test(error.message)
    ? error.message
    : fallback;
}

const STATUS_META: Record<
  Contribution["status"],
  { label: string; className: string; Icon: typeof Clock }
> = {
  pending: {
    label: "Chờ kiểm duyệt",
    className: "border-warning/40 bg-warning/10 text-warning-strong",
    Icon: Clock,
  },
  approved: {
    label: "Đã công bố",
    className: "border-success/40 bg-success/10 text-success-strong",
    Icon: CheckCircle,
  },
  rejected: {
    label: "Bị từ chối",
    className: "border-error/40 bg-error/10 text-error-strong",
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: Contribution["status"] }) {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-semibold ${meta.className}`}
    >
      <Icon size={14} aria-hidden />
      {meta.label}
    </span>
  );
}

export function FeedbackBanner({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;
  return (
    <div
      role={feedback.tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-card border px-4 py-3 text-sm ${
        feedback.tone === "error"
          ? "border-error/40 bg-error/10 text-error-strong"
          : "border-success/40 bg-success/10 text-success-strong"
      }`}
    >
      {feedback.tone === "error" ? (
        <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
      ) : (
        <CheckCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
      )}
      <span>{feedback.message}</span>
    </div>
  );
}

export function Panel({
  id,
  title,
  icon: Icon,
  count,
  description,
  children,
}: {
  id: string;
  title: string;
  icon?: typeof Clock;
  count?: ReactNode;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="rounded-card border border-line bg-surface"
    >
      <header className="border-b border-line px-5 py-4 sm:px-6">
        <h1
          id={`${id}-heading`}
          className="m-0 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
        >
          {Icon && (
            <Icon size={20} className="shrink-0 self-center text-primary" aria-hidden />
          )}
          {title}
          {count !== undefined && (
            <span className="text-sm font-normal text-ink-soft">({count})</span>
          )}
        </h1>
        {description && (
          <p className="m-0 mt-1 max-w-prose text-sm text-ink-soft">{description}</p>
        )}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
