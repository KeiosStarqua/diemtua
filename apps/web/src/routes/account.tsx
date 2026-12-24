import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  LoaderCircle,
  LogOut,
  Star,
  UserRound,
  XCircle,
} from 'lucide-react'
import LocationCard from '../components/LocationCard'
import { CategoryBadge, Stars } from '../components/ui'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Alert } from '../components/arc/alert/alert'
import { Badge as ArcBadge } from '../components/arc/badge/badge'
import { ConfirmMorph } from '../components/arc/confirm-morph/confirm-morph'
import { EmptyState } from '../components/arc/empty-state/empty-state'
import { ExpandableText } from '../components/arc/expandable-text/expandable-text'
import { FormField } from '../components/arc/form-field/form-field'
import { Input as ArcInput } from '../components/arc/input/input'
import {
  NotificationCenter,
  type NotificationItem,
} from '../components/arc/notification-center/notification-center'
import { PasswordField } from '../components/arc/password-field/password-field'
import {
  PasswordStrength,
  createPasswordRules,
  type PasswordStrengthMessagesInput,
} from '../components/arc/password-strength/password-strength'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/arc/tabs/tabs'
import { useToastStack } from '../components/arc/toast-stack/toast-stack'
import { formatDate } from '@diemtua/core/lib/geo'
import { authClient, signInWithIdentifier } from '@diemtua/core/auth-client'
import { useApp, type Contribution, type UserRole } from '../lib/store'

export const Route = createFileRoute('/account')({
  component: Account,
})

type AuthMode = 'signin' | 'signup'

const ROLE_LABEL: Record<UserRole, string> = {
  parent: 'Phụ huynh',
  admin: 'Quản trị viên',
}

const STATUS_META: Record<
  Contribution['status'],
  { label: string; tone: 'warning' | 'success' | 'danger' }
> = {
  pending: { label: 'Chờ kiểm duyệt', tone: 'warning' },
  approved: { label: 'Đã công bố', tone: 'success' },
  rejected: { label: 'Bị từ chối', tone: 'danger' },
}

const CONTRIBUTION_NOTIFICATION_TITLE: Record<Contribution['status'], string> = {
  pending: 'Đề xuất đang chờ kiểm duyệt',
  approved: 'Đề xuất đã được công bố',
  rejected: 'Đề xuất bị từ chối',
}

const PASSWORD_FIELD_MESSAGES = {
  showPassword: 'Hiện mật khẩu',
  hidePassword: 'Ẩn mật khẩu',
}

const PASSWORD_RULES = createPasswordRules({
  minLength: 8,
  labels: {
    length: (minLength) => `Ít nhất ${minLength} ký tự`,
    case: 'Có chữ hoa và chữ thường',
    number: 'Có ít nhất một chữ số',
    symbol: 'Có ký tự đặc biệt',
  },
})

const PASSWORD_STRENGTH_MESSAGES: PasswordStrengthMessagesInput = {
  levels: {
    tooShort: 'Quá ngắn',
    weak: 'Yếu',
    fair: 'Trung bình',
    good: 'Tốt',
    strong: 'Mạnh',
  },
  showPassword: 'Hiện mật khẩu',
  meterLabel: 'Độ mạnh mật khẩu',
  noPassword: 'Chưa có mật khẩu',
  rulesLabel: 'Gợi ý mật khẩu mạnh',
  ruleMet: ', đã đạt',
  ruleNotMet: ', chưa đạt',
  remainingPrefix: 'còn',
  remainingSuffix: 'ký tự',
  summary: ({ label, met, total }) =>
    `Độ mạnh: ${label}. Đã đạt ${met} trên ${total} gợi ý.`,
}

function StatusBadge({ status }: { status: Contribution['status'] }) {
  const meta = STATUS_META[status]
  const Icon =
    status === 'pending' ? Clock : status === 'approved' ? CheckCircle2 : XCircle
  return (
    <ArcBadge tone={meta.tone} size="sm" icon={<Icon size={14} aria-hidden />}>
      {meta.label}
    </ArcBadge>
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
    locations,
  } = useApp()
  const { toast } = useToastStack()
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(new Set())
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<Set<string>>(
    new Set(),
  )

  function switchAuthMode(nextMode: AuthMode) {
    setAuthMode(nextMode)
    setLoginError('')
  }

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (authMode === 'signup' && !name.trim()) {
      setLoginError('Vui lòng nhập tên hiển thị.')
      return
    }
    if (!identifier.trim() || !password) {
      setLoginError(
        authMode === 'signup'
          ? 'Vui lòng nhập email và mật khẩu.'
          : 'Vui lòng nhập email hoặc tên đăng nhập và mật khẩu.',
      )
      return
    }
    setSubmitting(true)
    setLoginError('')
    try {
      const result =
        authMode === 'signup'
          ? await authClient.signUp.email({
              name: name.trim(),
              email: identifier.trim(),
              password,
            })
          : await signInWithIdentifier(identifier, password)
      if (result.error) {
        setLoginError(result.error.message ?? 'Không thể xác thực tài khoản.')
        return
      }
      setPassword('')
      await refresh()
      toast({
        type: 'success',
        title: authMode === 'signup' ? 'Đã tạo tài khoản' : 'Đăng nhập thành công',
      })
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
        throw new Error(result.error.message ?? 'Không thể đăng xuất. Vui lòng thử lại.')
      }
      await refresh()
      setReadNotificationIds(new Set())
      setDismissedNotificationIds(new Set())
      toast({ type: 'success', title: 'Đã đăng xuất' })
    } catch (error) {
      const message = errorMessage(
        error,
        'Không thể đăng xuất. Vui lòng kiểm tra mạng và thử lại.',
      )
      setLogoutError(message)
      toast({ type: 'error', title: 'Không thể đăng xuất', description: message })
      throw new Error(message)
    } finally {
      setLoggingOut(false)
    }
  }

  if (!user) {
    const requiredLabel = (label: string) => (
      <span>
        {label} <span aria-hidden className="text-error">*</span>
        <span className="sr-only"> (bắt buộc)</span>
      </span>
    )

    const authForm = (
      <form
        className="space-y-4"
        onSubmit={handleAuthSubmit}
        aria-busy={submitting}
      >
        <p className="m-0 text-xs text-ink-soft">
          Trường có dấu <span className="text-error">*</span> là bắt buộc.
        </p>

        {authMode === 'signup' && (
          <FormField label={requiredLabel('Tên hiển thị')}>
            <ArcInput
              id="auth-name"
              label=""
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: Chị Lan"
              autoComplete="name"
              required
              aria-required
              disabled={submitting}
            />
          </FormField>
        )}

        <FormField
          label={requiredLabel(
            authMode === 'signup' ? 'Email' : 'Email hoặc tên đăng nhập',
          )}
          hint={authMode === 'signin' ? 'Nhập email hoặc tên đăng nhập đã được cấp.' : undefined}
        >
          <ArcInput
            id="auth-email"
            label=""
            type={authMode === 'signup' ? 'email' : 'text'}
            required
            aria-required
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder={
              authMode === 'signup' ? 'ban@vidu.com' : 'ban@vidu.com hoặc tên đăng nhập'
            }
            autoComplete="username"
            disabled={submitting}
          />
        </FormField>

        {authMode === 'signup' ? (
          <FormField
            label={requiredLabel('Mật khẩu')}
            hint="Tối thiểu 8 ký tự để tạo tài khoản."
          >
            <PasswordStrength
              id="auth-password"
              label=""
              value={password}
              onValueChange={(next) => setPassword(next)}
              rules={PASSWORD_RULES}
              messages={PASSWORD_STRENGTH_MESSAGES}
              required
              aria-required
              minLength={8}
              placeholder="Ít nhất 8 ký tự"
              autoComplete="new-password"
              disabled={submitting}
            />
          </FormField>
        ) : (
          <FormField label={requiredLabel('Mật khẩu')} hint="Tối thiểu 8 ký tự.">
            <PasswordField
              id="auth-password"
              label=""
              messages={PASSWORD_FIELD_MESSAGES}
              required
              aria-required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ít nhất 8 ký tự"
              autoComplete="current-password"
              disabled={submitting}
            />
          </FormField>
        )}

        {loginError && (
          <Alert tone="danger" title={loginError}>
            Kiểm tra lại thông tin đã nhập và thử lại.
          </Alert>
        )}

        <Alert tone="info" title="Tài khoản mới và quyền riêng tư">
          Tài khoản mới mặc định là Phụ huynh; quyền quản trị viên do hệ thống cấp. Không
          nhập thông tin cá nhân thật của trẻ hay hồ sơ y tế.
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
    )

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

          <Tabs
            value={authMode}
            onValueChange={(value) => switchAuthMode(value as AuthMode)}
          >
            <TabsList aria-label="Chọn hình thức tài khoản">
              <TabsTrigger value="signin" disabled={submitting}>
                Đăng nhập
              </TabsTrigger>
              <TabsTrigger value="signup" disabled={submitting}>
                Tạo tài khoản
              </TabsTrigger>
            </TabsList>
            <TabsContent value="signin">{authForm}</TabsContent>
            <TabsContent value="signup">{authForm}</TabsContent>
          </Tabs>
        </Card>
      </main>
    )
  }

  const savedLocations = locations.filter((location) => savedIds.includes(location.id))

  const notifications: NotificationItem[] = []
  for (const item of contributions) {
    const id = `contribution:${item.id}`
    if (dismissedNotificationIds.has(id)) continue
    notifications.push({
      id,
      title: CONTRIBUTION_NOTIFICATION_TITLE[item.status],
      description: `${item.name} · ${STATUS_META[item.status].label}`,
      time: formatDate(item.submittedAt),
      read: readNotificationIds.has(id),
      tone: item.status === 'approved' ? 'success' : 'warning',
    })
  }
  for (const review of myReviews) {
    const id = `review:${review.id}`
    if (dismissedNotificationIds.has(id)) continue
    const location = locations.find((loc) => loc.id === review.locationId)
    notifications.push({
      id,
      title:
        review.status === 'pending'
          ? 'Đánh giá đang chờ kiểm duyệt'
          : 'Đánh giá đã được công bố',
      description: `${location?.name ?? 'Cơ sở đã nhập'} · ${
        review.status === 'pending' ? 'Chờ kiểm duyệt' : 'Đã công bố'
      }`,
      time: formatDate(review.date),
      read: readNotificationIds.has(id),
      tone: review.status === 'pending' ? 'warning' : 'success',
    })
  }
  const notificationSignature = `${contributions
    .map((item) => `${item.id}:${item.status}`)
    .join('|')}#${myReviews.map((review) => `${review.id}:${review.status}`).join('|')}`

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
        <div className="flex flex-wrap items-center gap-2">
          {notifications.length > 0 && (
            <NotificationCenter
              key={notificationSignature}
              notifications={notifications}
              label="Thông báo của bạn"
              onReadChange={(item, read) => {
                setReadNotificationIds((prev) => {
                  const next = new Set(prev)
                  if (read) next.add(item.id)
                  else next.delete(item.id)
                  return next
                })
              }}
              onDismiss={(item) => {
                setDismissedNotificationIds((prev) => new Set(prev).add(item.id))
              }}
            />
          )}
          <ConfirmMorph
            label="Đăng xuất"
            prompt="Đăng xuất khỏi tài khoản?"
            confirmLabel="Đăng xuất"
            cancelLabel="Hủy"
            pendingLabel="Đang đăng xuất…"
            doneLabel="Đã đăng xuất"
            errorLabel="Không thể đăng xuất"
            retryLabel="Thử lại"
            tone="neutral"
            icon={<LogOut size={16} aria-hidden />}
            onConfirm={handleLogout}
            disabled={loggingOut}
          />
        </div>
        {logoutError && (
          <div className="w-full">
            <Alert tone="danger" title="Không thể đăng xuất">
              {logoutError}
            </Alert>
          </div>
        )}
      </Card>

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
            <EmptyState
              title="Chưa có địa điểm nào được lưu"
              description="Khám phá bản đồ hỗ trợ và nhấn biểu tượng đánh dấu để lưu lại."
              icon={<Bookmark size={20} aria-hidden />}
              action={
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-card px-4 text-sm font-medium text-primary hover:bg-primary-soft"
                >
                  Khám phá bản đồ hỗ trợ
                </Link>
              }
            />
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
            <EmptyState
              title="Bạn chưa gửi đánh giá nào"
              description="Mở trang chi tiết một cơ sở trên bản đồ hỗ trợ để chia sẻ trải nghiệm của bạn."
              icon={<Star size={20} aria-hidden />}
              action={
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-card px-4 text-sm font-medium text-primary hover:bg-primary-soft"
                >
                  Khám phá bản đồ hỗ trợ
                </Link>
              }
            />
          ) : (
            <ul className="m-0 list-none divide-y divide-line rounded-card border border-line bg-card p-0">
              {myReviews.map((review) => {
                const location = locations.find((loc) => loc.id === review.locationId)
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
                    <ExpandableText lines={3} moreLabel="Xem thêm" lessLabel="Thu gọn">
                      <span className="text-sm leading-relaxed break-words text-ink">
                        {review.text}
                      </span>
                    </ExpandableText>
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
            <EmptyState
              title="Bạn chưa gửi đề xuất nào"
              description="Chia sẻ một cơ sở bạn biết để cộng đồng cùng tham khảo."
              icon={<FileText size={20} aria-hidden />}
              action={
                <Link
                  to="/community"
                  className="inline-flex min-h-11 items-center justify-center rounded-btn border border-line bg-card px-4 text-sm font-medium text-primary hover:bg-primary-soft"
                >
                  Đề xuất địa điểm mới
                </Link>
              }
            />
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
