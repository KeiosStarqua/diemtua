import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  LoaderCircle,
  LogOut,
  ShieldCheck,
  Star,
  UserRound,
  XCircle,
} from 'lucide-react'
import LocationCard from '../components/LocationCard'
import { CategoryBadge, Stars, VerificationBadge } from '../components/ui'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import { LOCATIONS } from '../data/locations'
import { VERIFICATION, type VerificationStatus } from '../lib/categories'
import { formatDate } from '../lib/geo'
import { authClient } from '../lib/auth-client'
import { useApp, type Contribution, type UserRole } from '../lib/store'

export const Route = createFileRoute('/account')({
  component: Account,
})

type AuthMode = 'signin' | 'signup'

const ROLE_LABEL: Record<UserRole, string> = {
  parent: 'Phụ huynh',
  admin: 'Quản trị viên',
}

const STATUS_META = {
  pending: {
    label: 'Chờ kiểm duyệt',
    Icon: Clock,
    className: 'border-warning/40 bg-warning/10 text-ink',
  },
  approved: {
    label: 'Đã công bố',
    Icon: CheckCircle2,
    className: 'border-success/30 bg-success/10 text-success',
  },
  rejected: {
    label: 'Bị từ chối',
    Icon: XCircle,
    className: 'border-error/30 bg-error/10 text-error',
  },
} as const

function StatusBadge({ status }: { status: Contribution['status'] }) {
  const meta = STATUS_META[status]
  const Icon = meta.Icon
  return (
    <Badge variant="outline" className={`gap-1.5 ${meta.className}`}>
      <Icon
        size={14}
        aria-hidden
        className={status === 'pending' ? 'text-warning' : undefined}
      />
      {meta.label}
    </Badge>
  )
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message && !/failed to fetch/i.test(error.message)
    ? error.message
    : fallback
}

function Account() {
  const {
    user,
    refresh,
    savedIds,
    myReviews,
    contributions,
    reports,
    moderateContribution,
    verificationOverrides,
    setVerification,
  } = useApp()
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [moderationBusy, setModerationBusy] = useState<string | null>(null)
  const [moderationErrors, setModerationErrors] = useState<Record<string, string>>({})
  const [verificationBusy, setVerificationBusy] = useState<string | null>(null)
  const [verificationErrors, setVerificationErrors] = useState<Record<string, string>>({})

  function switchAuthMode(nextMode: AuthMode) {
    setAuthMode(nextMode)
    setLoginError('')
  }

  function handleAuthTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const nextMode =
      event.key === 'Home'
        ? 'signin'
        : event.key === 'End'
          ? 'signup'
          : authMode === 'signin'
            ? 'signup'
            : 'signin'
    switchAuthMode(nextMode)
    document.getElementById(`auth-tab-${nextMode}`)?.focus()
  }

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (authMode === 'signup' && !name.trim()) {
      setLoginError('Vui lòng nhập tên hiển thị.')
      return
    }
    if (!email.trim() || !password) {
      setLoginError('Vui lòng nhập email và mật khẩu.')
      return
    }
    setSubmitting(true)
    setLoginError('')
    try {
      const result =
        authMode === 'signup'
          ? await authClient.signUp.email({
              name: name.trim(),
              email: email.trim(),
              password,
            })
          : await authClient.signIn.email({
              email: email.trim(),
              password,
            })
      if (result.error) {
        setLoginError(result.error.message ?? 'Không thể xác thực tài khoản.')
        return
      }
      setPassword('')
      await refresh()
    } catch {
      setLoginError('Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    setLogoutError('')
    try {
      const result = await authClient.signOut()
      if (result?.error) {
        setLogoutError(result.error.message ?? 'Không thể đăng xuất. Vui lòng thử lại.')
        return
      }
      await refresh()
    } catch {
      setLogoutError('Không thể đăng xuất. Vui lòng kiểm tra mạng và thử lại.')
    } finally {
      setLoggingOut(false)
    }
  }

  async function handleModerate(id: string, status: Contribution['status']) {
    if (moderationBusy) return
    const key = `${id}:${status}`
    setModerationBusy(key)
    setModerationErrors((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    try {
      await moderateContribution(id, status)
    } catch (error) {
      setModerationErrors((prev) => ({
        ...prev,
        [id]: errorMessage(
          error,
          'Không cập nhật được trạng thái đề xuất. Vui lòng thử lại.',
        ),
      }))
    } finally {
      setModerationBusy(null)
    }
  }

  async function handleVerification(locationId: string, status: VerificationStatus) {
    if (verificationBusy) return
    setVerificationBusy(locationId)
    setVerificationErrors((prev) => {
      const next = { ...prev }
      delete next[locationId]
      return next
    })
    try {
      await setVerification(locationId, status)
    } catch (error) {
      setVerificationErrors((prev) => ({
        ...prev,
        [locationId]: errorMessage(
          error,
          'Không lưu được trạng thái xác minh. Vui lòng thử lại.',
        ),
      }))
    } finally {
      setVerificationBusy(null)
    }
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-[640px] px-4 py-10 sm:px-6">
        <Card className="p-6 sm:p-8">
          <span className="mb-3 inline-grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-primary">
            <UserRound size={24} aria-hidden />
          </span>
          <h1 className="mt-0 mb-2 text-[32px] leading-tight font-semibold text-ink">
            Tài khoản phụ huynh
          </h1>
          <p className="mt-0 mb-6 text-base text-ink-soft">
            Đăng nhập để lưu địa điểm, viết đánh giá và đề xuất cơ sở. Khách vẫn có thể xem bản
            đồ, đọc kiến thức, xem đánh giá và báo cáo thông tin sai mà không cần tài khoản.
          </p>

          <div
            className="mb-5 flex gap-2"
            role="tablist"
            aria-label="Chọn hình thức tài khoản"
          >
            <Button
              id="auth-tab-signin"
              type="button"
              role="tab"
              aria-selected={authMode === 'signin'}
              aria-controls="auth-panel"
              tabIndex={authMode === 'signin' ? 0 : -1}
              variant={authMode === 'signin' ? 'default' : 'outline'}
              className="flex-1 text-sm"
              disabled={submitting}
              onClick={() => switchAuthMode('signin')}
              onKeyDown={handleAuthTabKeyDown}
            >
              Đăng nhập
            </Button>
            <Button
              id="auth-tab-signup"
              type="button"
              role="tab"
              aria-selected={authMode === 'signup'}
              aria-controls="auth-panel"
              tabIndex={authMode === 'signup' ? 0 : -1}
              variant={authMode === 'signup' ? 'default' : 'outline'}
              className="flex-1 text-sm"
              disabled={submitting}
              onClick={() => switchAuthMode('signup')}
              onKeyDown={handleAuthTabKeyDown}
            >
              Tạo tài khoản
            </Button>
          </div>

          <form
            id="auth-panel"
            role="tabpanel"
            aria-labelledby={`auth-tab-${authMode}`}
            className="space-y-4"
            onSubmit={handleAuthSubmit}
            aria-busy={submitting}
          >
            <p className="m-0 text-xs text-ink-soft">
              Trường có dấu <span className="text-error">*</span> là bắt buộc.
            </p>

            {authMode === 'signup' && (
              <div>
                <Label htmlFor="auth-name" className="mb-1.5">
                  <span>
                    Tên hiển thị <span aria-hidden className="text-error">*</span>
                  </span>
                  <span className="sr-only"> (bắt buộc)</span>
                </Label>
                <Input
                  id="auth-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ví dụ: Chị Lan"
                  autoComplete="name"
                  required
                  disabled={submitting}
                />
              </div>
            )}

            <div>
              <Label htmlFor="auth-email" className="mb-1.5">
                <span>
                  Email <span aria-hidden className="text-error">*</span>
                </span>
                <span className="sr-only"> (bắt buộc)</span>
              </Label>
              <Input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ban@vidu.com"
                autoComplete="email"
                disabled={submitting}
              />
            </div>

            <div>
              <Label htmlFor="auth-password" className="mb-1.5">
                <span>
                  Mật khẩu <span aria-hidden className="text-error">*</span>
                </span>
                <span className="sr-only"> (bắt buộc)</span>
              </Label>
              <Input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Ít nhất 8 ký tự"
                autoComplete={
                  authMode === 'signup' ? 'new-password' : 'current-password'
                }
                aria-describedby="auth-password-hint"
                disabled={submitting}
              />
              <p id="auth-password-hint" className="mt-1.5 mb-0 text-xs text-ink-soft">
                Tối thiểu 8 ký tự.
              </p>
            </div>

            {loginError && (
              <Alert
                role="alert"
                className="border-error/30 bg-error/10 px-3 py-2.5 text-error"
              >
                <AlertDescription className="gap-0.5 text-error">
                  <p className="m-0 font-medium">{loginError}</p>
                  <p className="m-0 text-xs leading-relaxed text-ink">
                    Kiểm tra lại thông tin đã nhập và thử lại.
                  </p>
                </AlertDescription>
              </Alert>
            )}

            <Alert
              role="note"
              className="border-transparent bg-primary-soft px-3 py-2.5 text-primary-hover"
            >
              <AlertDescription className="text-xs leading-relaxed text-primary-hover">
                Tài khoản mới mặc định là Phụ huynh; quyền quản trị viên do hệ thống cấp. Không
                nhập thông tin cá nhân thật của trẻ hay hồ sơ y tế.
              </AlertDescription>
            </Alert>

            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" aria-hidden />
                  Đang xử lý…
                </>
              ) : authMode === 'signup' ? (
                'Tạo tài khoản'
              ) : (
                'Đăng nhập'
              )}
            </Button>
          </form>
        </Card>
      </main>
    )
  }

  const savedLocations = LOCATIONS.filter((location) => savedIds.includes(location.id))

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <Card className="mb-6 flex-row flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            <UserRound size={24} aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="m-0 text-[26px] leading-tight font-semibold break-words text-ink sm:text-[32px]">
              Xin chào, {user.name}
            </h1>
            <p className="m-0 text-sm text-ink-soft">
              Vai trò: {ROLE_LABEL[user.role]}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="text-sm"
          onClick={() => {
            void handleLogout()
          }}
          disabled={loggingOut}
          aria-busy={loggingOut}
        >
          {loggingOut ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden />
          ) : (
            <LogOut size={16} aria-hidden />
          )}
          {loggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </Button>
        {logoutError && (
          <p role="alert" className="m-0 w-full text-sm text-error">
            {logoutError}
          </p>
        )}
      </Card>

      {user.role === 'admin' && (
        <section
          aria-labelledby="admin-heading"
          className="mb-6 overflow-hidden rounded-card border border-line bg-card"
        >
          <div className="border-b border-line p-5 sm:p-6">
            <h2
              id="admin-heading"
              className="m-0 flex items-center gap-2 text-2xl font-semibold text-ink"
            >
              <ShieldCheck size={24} aria-hidden className="shrink-0 text-primary" />
              Công cụ quản trị
            </h2>
            <p className="mt-1 mb-0 text-sm text-ink-soft">
              Kiểm duyệt nội dung, xác minh địa điểm và xem báo cáo từ cộng đồng.
            </p>
          </div>

          <div className="divide-y divide-line">
            <section aria-labelledby="moderation-heading" className="p-5 sm:p-6">
              <h3
                id="moderation-heading"
                className="m-0 mb-1 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
              >
                Kiểm duyệt nội dung
                <span className="text-sm font-normal text-ink-soft">
                  ({contributions.length})
                </span>
              </h3>
              <p className="mt-0 mb-4 max-w-prose text-sm text-ink-soft">
                Duyệt hoặc từ chối đề xuất địa điểm từ cộng đồng. Đã xác minh không đồng nghĩa
                chứng nhận chất lượng điều trị.
              </p>
              {contributions.length === 0 ? (
                <p className="m-0 rounded-btn border border-dashed border-line bg-background px-4 py-3 text-sm text-ink-soft">
                  Chưa có đề xuất nào. Đề xuất mới từ cộng đồng sẽ xuất hiện ở đây để bạn kiểm
                  duyệt.
                </p>
              ) : (
                <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
                  {contributions.map((item) => {
                    const approveKey = `${item.id}:approved`
                    const rejectKey = `${item.id}:rejected`
                    return (
                      <li key={item.id} className="p-4">
                        <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
                          <h4 className="m-0 min-w-0 text-base font-semibold break-words text-ink">
                            {item.name}
                          </h4>
                          <StatusBadge status={item.status} />
                        </div>
                        <div className="mb-1.5 flex flex-wrap gap-1.5">
                          {item.categories.map((category) => (
                            <CategoryBadge key={category} category={category} />
                          ))}
                        </div>
                        <p className="m-0 text-sm break-words text-ink">
                          {item.address} · {item.phone}
                        </p>
                        <p className="m-0 mt-0.5 text-sm break-words text-ink-soft">
                          Nguồn: {item.source} · Gửi bởi {item.submittedBy} ngày{' '}
                          {formatDate(item.submittedAt)}
                        </p>
                        {item.status === 'pending' && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button
                              type="button"
                              className="text-sm"
                              disabled={moderationBusy !== null}
                              aria-busy={moderationBusy === approveKey}
                              onClick={() => {
                                void handleModerate(item.id, 'approved')
                              }}
                            >
                              {moderationBusy === approveKey ? (
                                <LoaderCircle size={16} className="animate-spin" aria-hidden />
                              ) : (
                                <CheckCircle2 size={16} aria-hidden />
                              )}
                              {moderationBusy === approveKey
                                ? 'Đang lưu…'
                                : 'Duyệt và công bố'}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="text-sm"
                              disabled={moderationBusy !== null}
                              aria-busy={moderationBusy === rejectKey}
                              onClick={() => {
                                void handleModerate(item.id, 'rejected')
                              }}
                            >
                              {moderationBusy === rejectKey ? (
                                <LoaderCircle size={16} className="animate-spin" aria-hidden />
                              ) : (
                                <XCircle size={16} aria-hidden />
                              )}
                              {moderationBusy === rejectKey ? 'Đang lưu…' : 'Từ chối'}
                            </Button>
                          </div>
                        )}
                        {moderationErrors[item.id] && (
                          <p role="alert" className="mt-2 mb-0 text-sm text-error">
                            {moderationErrors[item.id]}
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section aria-labelledby="verify-heading" className="p-5 sm:p-6">
              <h3
                id="verify-heading"
                className="m-0 mb-1 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
              >
                Xác minh địa điểm
                <span className="text-sm font-normal text-ink-soft">
                  ({LOCATIONS.length})
                </span>
              </h3>
              <p className="mt-0 mb-4 max-w-prose text-sm text-ink-soft">
                Cập nhật trạng thái xác minh cho từng địa điểm. Thay đổi hiển thị trên bản đồ,
                thẻ cơ sở và trang chi tiết. Đã xác minh không đồng nghĩa chứng nhận chất lượng
                điều trị.
              </p>
              <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
                {LOCATIONS.map((location) => {
                  const current =
                    verificationOverrides[location.id] ?? location.verification
                  const selectId = `verify-${location.id}`
                  const busy = verificationBusy === location.id
                  return (
                    <li key={location.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                        <div className="min-w-0 flex-1 basis-48">
                          <p className="m-0 text-sm font-semibold break-words text-ink">
                            {location.name}
                          </p>
                          <p className="m-0 text-xs text-ink-soft">{location.district}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <VerificationBadge status={current} showHelp={false} />
                          <Label htmlFor={selectId} className="sr-only">
                            Trạng thái xác minh cho {location.name}
                          </Label>
                          <Select
                            value={current}
                            disabled={verificationBusy !== null}
                            onValueChange={(value) => {
                              void handleVerification(
                                location.id,
                                value as VerificationStatus,
                              )
                            }}
                          >
                            <SelectTrigger
                              id={selectId}
                              size="sm"
                              className="min-h-11 w-44 max-w-full text-sm"
                              aria-busy={busy}
                            >
                              <SelectValue>{VERIFICATION[current].label}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              {(Object.keys(VERIFICATION) as VerificationStatus[]).map(
                                (status) => (
                                  <SelectItem key={status} value={status}>
                                    {VERIFICATION[status].label}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {busy && (
                        <p role="status" className="mt-1.5 mb-0 text-xs text-ink-soft">
                          Đang lưu trạng thái…
                        </p>
                      )}
                      {verificationErrors[location.id] && (
                        <p role="alert" className="mt-1.5 mb-0 text-sm text-error">
                          {verificationErrors[location.id]}
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>

            <section aria-labelledby="reports-heading" className="p-5 sm:p-6">
              <h3
                id="reports-heading"
                className="m-0 mb-3 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold text-ink"
              >
                Báo cáo thông tin sai
                <span className="text-sm font-normal text-ink-soft">
                  ({reports.length})
                </span>
              </h3>
              {reports.length === 0 ? (
                <p className="m-0 rounded-btn border border-dashed border-line bg-background px-4 py-3 text-sm text-ink-soft">
                  Chưa có báo cáo nào. Báo cáo thông tin sai từ cộng đồng sẽ xuất hiện ở đây.
                </p>
              ) : (
                <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
                  {reports.map((report) => (
                    <li key={report.id} className="p-4">
                      <p className="m-0 text-sm font-semibold break-words text-ink">
                        {report.locationName}
                      </p>
                      <p className="m-0 mt-0.5 text-sm break-words text-ink-soft">
                        {report.reason} · {formatDate(report.submittedAt)}
                      </p>
                      {report.details && (
                        <p className="m-0 mt-1 text-sm break-words text-ink">
                          {report.details}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </section>
      )}

      <div className="space-y-8">
        <section id="saved" aria-labelledby="saved-heading">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Bookmark size={20} aria-hidden className="shrink-0 text-primary" />
            <h2
              id="saved-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold text-ink"
            >
              Địa điểm đã lưu
              <span className="text-base font-normal text-ink-soft">
                ({savedLocations.length})
              </span>
            </h2>
          </div>
          {savedLocations.length === 0 ? (
            <p className="m-0 rounded-card border border-line bg-card px-5 py-4 text-sm text-ink-soft">
              Chưa có địa điểm nào được lưu.{' '}
              <Link to="/" className="font-medium underline underline-offset-2">
                Khám phá bản đồ hỗ trợ
              </Link>{' '}
              và nhấn biểu tượng đánh dấu để lưu lại.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {savedLocations.map((location) => (
                <LocationCard key={location.id} location={location} />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="my-reviews-heading">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Star size={20} aria-hidden className="shrink-0 text-primary" />
            <h2
              id="my-reviews-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold text-ink"
            >
              Đánh giá của tôi
              <span className="text-base font-normal text-ink-soft">
                ({myReviews.length})
              </span>
            </h2>
          </div>
          {myReviews.length === 0 ? (
            <p className="m-0 rounded-card border border-line bg-card px-5 py-4 text-sm text-ink-soft">
              Bạn chưa gửi đánh giá nào. Mở trang chi tiết một cơ sở trên{' '}
              <Link to="/" className="font-medium underline underline-offset-2">
                bản đồ hỗ trợ
              </Link>{' '}
              để chia sẻ trải nghiệm của bạn.
            </p>
          ) : (
            <ul className="m-0 list-none divide-y divide-line rounded-card border border-line bg-card p-0">
              {myReviews.map((review) => {
                const location = LOCATIONS.find((loc) => loc.id === review.locationId)
                return (
                  <li key={review.id} className="p-4">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      {location ? (
                        <h3 className="m-0 min-w-0 text-base font-semibold break-words">
                          <Link
                            to="/locations/$locationId"
                            params={{ locationId: location.id }}
                            className="text-ink underline decoration-line underline-offset-2 hover:text-primary hover:decoration-primary"
                          >
                            {location.name}
                          </Link>
                        </h3>
                      ) : (
                        <h3 className="m-0 min-w-0 text-base font-semibold break-words text-ink">
                          Cơ sở đã nhập
                        </h3>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          status={review.status === 'pending' ? 'pending' : 'approved'}
                        />
                        <span className="text-xs text-ink-soft">
                          {formatDate(review.date)}
                        </span>
                      </div>
                    </div>
                    <div className="mb-1.5 flex items-center gap-2">
                      <Stars value={review.overall} />
                      <span className="text-sm font-semibold text-ink">
                        {review.overall.toFixed(1).replace('.', ',')}
                      </span>
                    </div>
                    <p className="m-0 text-sm leading-relaxed break-words text-ink">
                      {review.text}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="contributions-heading">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <FileText size={20} aria-hidden className="shrink-0 text-primary" />
            <h2
              id="contributions-heading"
              className="m-0 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold text-ink"
            >
              Đóng góp của tôi
              <span className="text-base font-normal text-ink-soft">
                ({contributions.length})
              </span>
            </h2>
          </div>
          {contributions.length === 0 ? (
            <p className="m-0 rounded-card border border-line bg-card px-5 py-4 text-sm text-ink-soft">
              Bạn chưa gửi đề xuất nào.{' '}
              <Link to="/community" className="font-medium underline underline-offset-2">
                Đề xuất địa điểm mới
              </Link>
              .
            </p>
          ) : (
            <ul className="m-0 list-none divide-y divide-line rounded-card border border-line bg-card p-0">
              {contributions.map((item) => (
                <li key={item.id} className="p-4">
                  <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
                    <h3 className="m-0 min-w-0 text-base font-semibold break-words text-ink">
                      {item.name}
                    </h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {item.categories.map((category) => (
                      <CategoryBadge key={category} category={category} />
                    ))}
                  </div>
                  <p className="m-0 text-sm break-words text-ink-soft">
                    {item.address} · {item.phone}
                  </p>
                  <p className="m-0 mt-0.5 text-xs break-words text-ink-soft">
                    Gửi ngày {formatDate(item.submittedAt)} · Nguồn: {item.source}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
