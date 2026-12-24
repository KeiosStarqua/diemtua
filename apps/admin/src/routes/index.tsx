import { useCallback, useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  CheckCircle,
  CircleNotch,
  Clock,
  FileText,
  MapPin,
  ShieldCheck,
  SignOut,
  UsersThree,
  WarningCircle,
  XCircle,
} from '@phosphor-icons/react'
import { authClient } from '@diemtua/core/auth-client'
import { LOCATIONS } from '@diemtua/core/data/locations'
import type {
  AppState,
  Contribution,
  ManagedUser,
} from '@diemtua/core/lib/app-types'
import {
  CATEGORIES,
  VERIFICATION,
  type VerificationStatus,
} from '@diemtua/core/lib/categories'
import { formatDate } from '@diemtua/core/lib/geo'
import {
  fetchState,
  moderateContribution,
  setUserRole,
  setVerification,
} from '../lib/api'

export const Route = createFileRoute('/')({
  component: AdminPage,
})

const STATUS_META: Record<
  Contribution['status'],
  { label: string; className: string; Icon: typeof Clock }
> = {
  pending: {
    label: 'Chờ kiểm duyệt',
    className: 'border-warning/40 bg-warning/10 text-warning-strong',
    Icon: Clock,
  },
  approved: {
    label: 'Đã công bố',
    className: 'border-success/40 bg-success/10 text-success-strong',
    Icon: CheckCircle,
  },
  rejected: {
    label: 'Bị từ chối',
    className: 'border-error/40 bg-error/10 text-error-strong',
    Icon: XCircle,
  },
}

const VERIFICATION_STATUSES = Object.keys(VERIFICATION) as VerificationStatus[]

const PRIMARY_BTN =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-primary bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
const SECONDARY_BTN =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-line bg-surface px-4 text-sm font-medium text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-60'
const DANGER_BTN =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-error/60 bg-surface px-4 text-sm font-medium text-error-strong hover:bg-error/10 disabled:cursor-not-allowed disabled:opacity-60'
const INPUT_CLS =
  'min-h-11 w-full rounded-btn border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-60'

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message && !/failed to fetch/i.test(error.message)
    ? error.message
    : fallback
}

function StatusBadge({ status }: { status: Contribution['status'] }) {
  const meta = STATUS_META[status]
  const Icon = meta.Icon
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-semibold ${meta.className}`}
    >
      <Icon size={14} aria-hidden />
      {meta.label}
    </span>
  )
}

function LoginForm({ onSignedIn }: { onSignedIn: () => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      })
      if (result.error) {
        setError(result.error.message ?? 'Không thể đăng nhập.')
        return
      }
      setPassword('')
      await onSignedIn()
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.')
    } finally {
      setSubmitting(false)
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
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="quantri@vidu.com"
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
              'Đăng nhập'
            )}
          </button>
        </form>

        <p className="mt-4 mb-0 text-xs text-ink-muted">
          Chỉ tài khoản quản trị viên mới truy cập được ứng dụng này. Tài khoản phụ
          huynh vui lòng dùng ứng dụng chính.
        </p>
      </section>
    </main>
  )
}

function AdminPage() {
  const [state, setState] = useState<AppState | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error'
    message: string
  } | null>(null)
  const [confirming, setConfirming] = useState<{
    id: string
    status: 'approved' | 'rejected'
  } | null>(null)
  const [moderationBusy, setModerationBusy] = useState<string | null>(null)
  const [verificationBusy, setVerificationBusy] = useState<string | null>(null)
  const [userBusy, setUserBusy] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoadError('')
      setState(await fetchState())
    } catch (error) {
      setLoadError(errorMessage(error, 'Không tải được dữ liệu quản trị.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setLoadError('')
    try {
      const result = await authClient.signOut()
      if (result?.error) {
        throw new Error(result.error.message ?? 'Không thể đăng xuất. Vui lòng thử lại.')
      }
      setFeedback(null)
      setConfirming(null)
      await refresh()
    } catch (error) {
      setLoadError(errorMessage(error, 'Không thể đăng xuất. Vui lòng thử lại.'))
    } finally {
      setLoggingOut(false)
    }
  }

  async function handleModerate(
    item: Contribution,
    status: 'approved' | 'rejected',
  ) {
    if (moderationBusy) return
    const key = `${item.id}:${status}`
    setModerationBusy(key)
    setFeedback(null)
    try {
      await moderateContribution(item.id, status)
      await refresh()
      setConfirming(null)
      setFeedback({
        tone: 'success',
        message:
          status === 'approved'
            ? `Đã duyệt và công bố đề xuất “${item.name}”.`
            : `Đã từ chối đề xuất “${item.name}”.`,
      })
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: errorMessage(
          error,
          'Không cập nhật được trạng thái đề xuất. Vui lòng thử lại.',
        ),
      })
    } finally {
      setModerationBusy(null)
    }
  }

  async function handleVerification(
    locationId: string,
    locationName: string,
    status: VerificationStatus,
  ) {
    if (verificationBusy) return
    setVerificationBusy(locationId)
    setFeedback(null)
    try {
      await setVerification(locationId, status)
      await refresh()
      setFeedback({
        tone: 'success',
        message: `Đã cập nhật trạng thái xác minh cho ${locationName}: ${VERIFICATION[status].label}.`,
      })
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: errorMessage(
          error,
          `Không lưu được trạng thái xác minh cho ${locationName}. Vui lòng thử lại.`,
        ),
      })
    } finally {
      setVerificationBusy(null)
    }
  }

  async function handleUserRole(
    target: ManagedUser,
    role: 'parent' | 'admin',
  ) {
    if (userBusy) return
    setUserBusy(target.id)
    setFeedback(null)
    try {
      await setUserRole(target.id, role)
      await refresh()
      setFeedback({
        tone: 'success',
        message:
          role === 'admin'
            ? `Đã cấp quyền quản trị cho ${target.email}.`
            : `Đã hạ ${target.email} xuống tài khoản phụ huynh.`,
      })
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: errorMessage(
          error,
          `Không cập nhật được vai trò của ${target.email}. Vui lòng thử lại.`,
        ),
      })
    } finally {
      setUserBusy(null)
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
    )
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
    )
  }

  if (!state?.user) {
    return <LoginForm onSignedIn={refresh} />
  }

  if (state.user.role !== 'admin') {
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
            bằng {state.user.email}. Vui lòng đăng xuất và dùng tài khoản quản trị viên.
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
    )
  }

  const pendingCount = state.contributions.filter(
    (item) => item.status === 'pending',
  ).length
  const sortedContributions = [...state.contributions].sort(
    (a, b) => Number(a.status !== 'pending') - Number(b.status !== 'pending'),
  )

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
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
              {state.user.name} · {state.user.email}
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
      </header>

      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <nav aria-label="Mục quản trị" className="flex flex-wrap gap-2">
          <a href="#moderation" className={SECONDARY_BTN}>
            Kiểm duyệt nội dung ({pendingCount})
          </a>
          <a href="#verification" className={SECONDARY_BTN}>
            Xác minh địa điểm ({LOCATIONS.length})
          </a>
          <a href="#reports" className={SECONDARY_BTN}>
            Báo cáo thông tin sai ({state.reports.length})
          </a>
          <a href="#users" className={SECONDARY_BTN}>
            Người dùng ({state.users.length})
          </a>
        </nav>

        {feedback && (
          <div
            role={feedback.tone === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2 rounded-card border px-4 py-3 text-sm ${
              feedback.tone === 'error'
                ? 'border-error/40 bg-error/10 text-error-strong'
                : 'border-success/40 bg-success/10 text-success-strong'
            }`}
          >
            {feedback.tone === 'error' ? (
              <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
            ) : (
              <CheckCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-card border border-error/40 bg-error/10 px-4 py-3 text-sm text-error-strong"
          >
            <WarningCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
            <span>{loadError}</span>
          </div>
        )}

        <section
          id="moderation"
          aria-labelledby="moderation-heading"
          className="rounded-card border border-line bg-surface"
        >
          <header className="border-b border-line px-5 py-4 sm:px-6">
            <h2
              id="moderation-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
            >
              <FileText size={20} className="shrink-0 self-center text-primary" aria-hidden />
              Kiểm duyệt nội dung
              <span className="text-sm font-normal text-ink-soft">
                ({pendingCount} chờ duyệt / {state.contributions.length})
              </span>
            </h2>
            <p className="m-0 mt-1 max-w-prose text-sm text-ink-soft">
              Duyệt hoặc từ chối đề xuất địa điểm từ cộng đồng. “Đã xác minh” không
              đồng nghĩa chứng nhận chất lượng điều trị.
            </p>
          </header>
          <div className="p-5 sm:p-6">
            {sortedContributions.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Chưa có đề xuất nào.</p>
            ) : (
              <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
                {sortedContributions.map((item) => (
                  <li key={item.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="m-0 min-w-0 text-base font-semibold break-words text-ink">
                        {item.name}
                      </h3>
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
                      Nguồn: {item.source} · Gửi bởi {item.submittedBy} ngày{' '}
                      {formatDate(item.submittedAt)}
                    </p>

                    {item.status === 'pending' && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {confirming?.id === item.id ? (
                          <>
                            <span className="text-sm text-ink-soft">
                              Xác nhận{' '}
                              {confirming.status === 'approved'
                                ? 'duyệt và công bố'
                                : 'từ chối'}
                              ?
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void handleModerate(item, confirming.status)
                              }
                              disabled={moderationBusy !== null}
                              className={
                                confirming.status === 'approved'
                                  ? PRIMARY_BTN
                                  : DANGER_BTN
                              }
                            >
                              {moderationBusy ? (
                                <CircleNotch
                                  size={16}
                                  className="animate-spin"
                                  aria-hidden
                                />
                              ) : confirming.status === 'approved' ? (
                                <CheckCircle size={16} aria-hidden />
                              ) : (
                                <XCircle size={16} aria-hidden />
                              )}
                              {confirming.status === 'approved'
                                ? 'Xác nhận duyệt và công bố'
                                : 'Xác nhận từ chối'}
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
                                setConfirming({
                                  id: item.id,
                                  status: 'approved',
                                })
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
                                setConfirming({
                                  id: item.id,
                                  status: 'rejected',
                                })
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
          </div>
        </section>

        <section
          id="verification"
          aria-labelledby="verification-heading"
          className="rounded-card border border-line bg-surface"
        >
          <header className="border-b border-line px-5 py-4 sm:px-6">
            <h2
              id="verification-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
            >
              <MapPin size={20} className="shrink-0 self-center text-primary" aria-hidden />
              Xác minh địa điểm
              <span className="text-sm font-normal text-ink-soft">
                ({LOCATIONS.length})
              </span>
            </h2>
            <p className="m-0 mt-1 max-w-prose text-sm text-ink-soft">
              Cập nhật trạng thái xác minh cho từng địa điểm. Thay đổi hiển thị trên
              bản đồ, thẻ cơ sở và trang chi tiết. “Đã xác minh” không đồng nghĩa
              chứng nhận chất lượng điều trị.
            </p>
          </header>
          <div className="p-5 sm:p-6">
            <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
              {LOCATIONS.map((location) => {
                const current =
                  state.verificationOverrides[location.id] ?? location.verification
                const busy = verificationBusy === location.id
                return (
                  <li key={location.id} className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <div className="min-w-0 flex-1 basis-48">
                        <p className="m-0 text-sm font-semibold break-words text-ink">
                          {location.name}
                        </p>
                        <p className="m-0 text-xs text-ink-soft">
                          {location.district}
                        </p>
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
                            <CircleNotch
                              size={14}
                              className="animate-spin"
                              aria-hidden
                            />
                            Đang lưu…
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <section
          id="reports"
          aria-labelledby="reports-heading"
          className="rounded-card border border-line bg-surface"
        >
          <header className="border-b border-line px-5 py-4 sm:px-6">
            <h2
              id="reports-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
            >
              Báo cáo thông tin sai
              <span className="text-sm font-normal text-ink-soft">
                ({state.reports.length})
              </span>
            </h2>
          </header>
          <div className="p-5 sm:p-6">
            {state.reports.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Chưa có báo cáo nào.</p>
            ) : (
              <div className="overflow-x-auto rounded-btn border border-line">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Danh sách báo cáo thông tin sai
                  </caption>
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
                          {report.details || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
        <section
          id="users"
          aria-labelledby="users-heading"
          className="rounded-card border border-line bg-surface"
        >
          <header className="border-b border-line px-5 py-4 sm:px-6">
            <h2
              id="users-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
            >
              <UsersThree
                size={20}
                className="shrink-0 self-center text-primary"
                aria-hidden
              />
              Người dùng
              <span className="text-sm font-normal text-ink-soft">
                ({state.users.length})
              </span>
            </h2>
            <p className="m-0 mt-1 max-w-prose text-sm text-ink-soft">
              Cấp hoặc thu hồi quyền quản trị viên. Tài khoản của bạn không thể tự hạ
              quyền để tránh mất quyền truy cập.
            </p>
          </header>
          <div className="p-5 sm:p-6">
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
                      const isSelf = account.id === state.user?.id
                      const busy = userBusy === account.id
                      return (
                        <tr key={account.id} className="align-top">
                          <td className="px-4 py-3">
                            <p className="m-0 font-medium break-words text-ink">
                              {account.name}
                            </p>
                            <p className="m-0 text-ink-soft break-words">
                              {account.email}
                            </p>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-ink">
                            {account.role === 'admin'
                              ? 'Quản trị viên'
                              : 'Phụ huynh'}
                            {isSelf && (
                              <span className="ml-1 text-xs text-ink-muted">
                                (bạn)
                              </span>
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
                            ) : account.role === 'admin' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleUserRole(account, 'parent')
                                }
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
                                onClick={() => void handleUserRole(account, 'admin')}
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
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

      </main>
    </div>
  )
}
