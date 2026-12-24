import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Bookmark,
  CheckCircle2,
  FileText,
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
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group'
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
import { useApp, type UserRole } from '../lib/store'

export const Route = createFileRoute('/account')({
  component: Account,
})

const ROLE_LABEL: Record<UserRole, string> = {
  parent: 'Phụ huynh',
  admin: 'Quản trị viên',
}

const STATUS_LABEL = {
  pending: 'Chờ kiểm duyệt',
  approved: 'Đã công bố',
  rejected: 'Bị từ chối',
} as const

const STATUS_STYLES = {
  pending: 'border-warning/30 bg-warning/10 text-warning',
  approved: 'border-success/30 bg-success/10 text-success',
  rejected: 'border-error/30 bg-error/10 text-error',
} as const

function Account() {
  const {
    user,
    login,
    logout,
    savedIds,
    reviews,
    contributions,
    reports,
    moderateContribution,
    verificationOverrides,
    setVerification,
  } = useApp()
  const [name, setName] = useState('')
  const [role, setRole] = useState<UserRole>('parent')
  const [loginError, setLoginError] = useState('')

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

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!name.trim()) {
                setLoginError('Vui lòng nhập tên hiển thị.')
                return
              }
              setLoginError('')
              login(name, role)
            }}
          >
            <div>
              <Label htmlFor="login-name" className="mb-1.5">
                Tên hiển thị
              </Label>
              <Input
                id="login-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ví dụ: Chị Lan"
                autoComplete="nickname"
              />
            </div>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 p-0 text-sm font-medium text-ink">
                Vai trò (bản demo)
              </legend>
              <RadioGroup
                value={role}
                onValueChange={(value) => setRole(value as UserRole)}
                className="flex flex-wrap gap-2"
              >
                {(['parent', 'admin'] as UserRole[]).map((item) => (
                  <Label
                    key={item}
                    htmlFor={`role-${item}`}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-btn border px-3 text-sm font-normal ${
                      role === item
                        ? 'border-primary bg-primary-soft font-semibold text-primary-hover'
                        : 'border-line text-ink-soft'
                    }`}
                  >
                    <RadioGroupItem id={`role-${item}`} value={item} />
                    {ROLE_LABEL[item]}
                  </Label>
                ))}
              </RadioGroup>
            </fieldset>

            {loginError && (
              <Alert className="border-error/30 bg-error/10 px-3 py-2 text-error">
                <AlertDescription className="text-error">{loginError}</AlertDescription>
              </Alert>
            )}

            <Alert
              role="note"
              className="border-transparent bg-primary-soft px-3 py-2.5 text-primary-hover"
            >
              <AlertDescription className="text-xs leading-relaxed text-primary-hover">
                Đây là đăng nhập mô phỏng cho bản demo, lưu trong trình duyệt của bạn. Không nhập
                thông tin cá nhân thật của trẻ hay hồ sơ y tế.
              </AlertDescription>
            </Alert>

            <Button type="submit" className="w-full">
              Đăng nhập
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
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-primary">
            <UserRound size={24} aria-hidden />
          </span>
          <div>
            <h1 className="m-0 text-2xl font-semibold text-ink">Xin chào, {user.name}</h1>
            <p className="m-0 text-sm text-ink-soft">
              Vai trò: {ROLE_LABEL[user.role]}
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" className="text-sm" onClick={logout}>
          <LogOut size={16} aria-hidden />
          Đăng xuất
        </Button>
      </Card>

      {user.role === 'admin' && (
        <div className="mb-6 space-y-6">
          <Card role="region" aria-labelledby="moderation-heading" className="p-5 sm:p-6">
            <h2
              id="moderation-heading"
              className="mt-0 mb-1 flex items-center gap-2 text-xl font-semibold text-ink"
            >
              <ShieldCheck size={20} aria-hidden className="text-primary" />
              Kiểm duyệt nội dung
            </h2>
            <p className="mt-0 mb-4 text-sm text-ink-soft">
              Duyệt hoặc từ chối đề xuất địa điểm từ cộng đồng. Đã xác minh không đồng nghĩa
              chứng nhận chất lượng điều trị.
            </p>
            {contributions.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Chưa có đề xuất nào.</p>
            ) : (
              <ul className="m-0 list-none space-y-3 p-0">
                {contributions.map((item) => (
                  <li key={item.id}>
                    <Card className="p-4">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-ink">{item.name}</strong>
                        <Badge variant="outline" className={STATUS_STYLES[item.status]}>
                          {STATUS_LABEL[item.status]}
                        </Badge>
                      </div>
                      <p className="m-0 mb-1 text-sm text-ink">
                        {item.categories
                          .map((category) => CATEGORIES_LABEL[category])
                          .join(' · ')}
                      </p>
                      <p className="m-0 text-sm text-ink-soft">
                        {item.address} · {item.phone}
                      </p>
                      <p className="m-0 mt-1 text-sm text-ink-soft">
                        Nguồn: {item.source} · Gửi bởi {item.submittedBy} ngày{' '}
                        {formatDate(item.submittedAt)}
                      </p>
                      {item.status === 'pending' && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            className="text-sm"
                            onClick={() => moderateContribution(item.id, 'approved')}
                          >
                            <CheckCircle2 size={16} aria-hidden />
                            Duyệt và công bố
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-sm"
                            onClick={() => moderateContribution(item.id, 'rejected')}
                          >
                            <XCircle size={16} aria-hidden />
                            Từ chối
                          </Button>
                        </div>
                      )}
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card role="region" aria-labelledby="verify-heading" className="p-5 sm:p-6">
            <h2 id="verify-heading" className="mt-0 mb-1 text-xl font-semibold text-ink">
              Xác minh địa điểm
            </h2>
            <p className="mt-0 mb-4 text-sm text-ink-soft">
              Cập nhật trạng thái thông tin cho từng địa điểm. Thay đổi được lưu trong trình
              duyệt của bản demo và hiển thị trên bản đồ, thẻ cơ sở và trang chi tiết.
            </p>
            <ul className="m-0 list-none space-y-3 p-0">
              {LOCATIONS.map((location) => {
                const current =
                  verificationOverrides[location.id] ?? location.verification
                const selectId = `verify-${location.id}`
                return (
                  <li key={location.id}>
                    <Card className="flex-row flex-wrap items-center justify-between gap-3 p-3">
                      <div>
                        <p className="m-0 text-sm font-semibold text-ink">{location.name}</p>
                        <p className="m-0 text-xs text-ink-soft">{location.district}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <VerificationBadge status={current} showHelp={false} />
                        <Label htmlFor={selectId} className="sr-only">
                          Trạng thái xác minh cho {location.name}
                        </Label>
                        <Select
                          value={current}
                          onValueChange={(value) =>
                            setVerification(location.id, value as VerificationStatus)
                          }
                        >
                          <SelectTrigger
                            id={selectId}
                            size="sm"
                            className="w-auto text-sm"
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
                    </Card>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card role="region" aria-labelledby="reports-heading" className="p-5 sm:p-6">
            <h2 id="reports-heading" className="mt-0 mb-3 text-xl font-semibold text-ink">
              Báo cáo thông tin sai
            </h2>
            {reports.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Chưa có báo cáo nào.</p>
            ) : (
              <ul className="m-0 list-none space-y-3 p-0">
                {reports.map((report) => (
                  <li key={report.id}>
                    <Card className="p-3 text-sm">
                      <p className="m-0 font-semibold text-ink">{report.locationName}</p>
                      <p className="m-0 text-ink-soft">
                        {report.reason} · {formatDate(report.submittedAt)}
                      </p>
                      {report.details && <p className="m-0 mt-1 text-ink">{report.details}</p>}
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <div className="space-y-6">
        <section id="saved" aria-labelledby="saved-heading">
          <div className="mb-3 flex items-center gap-2">
            <Bookmark size={20} aria-hidden className="text-primary" />
            <h2 id="saved-heading" className="m-0 text-xl font-semibold text-ink">
              Địa điểm đã lưu ({savedLocations.length})
            </h2>
          </div>
          {savedLocations.length === 0 ? (
            <Card className="p-5 text-sm text-ink-soft">
              Chưa có địa điểm nào được lưu.{' '}
              <Link to="/" className="font-medium">
                Khám phá bản đồ hỗ trợ
              </Link>{' '}
              và nhấn biểu tượng đánh dấu để lưu lại.
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {savedLocations.map((location) => (
                <LocationCard key={location.id} location={location} />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="my-reviews-heading">
          <div className="mb-3 flex items-center gap-2">
            <Star size={20} aria-hidden className="text-primary" />
            <h2 id="my-reviews-heading" className="m-0 text-xl font-semibold text-ink">
              Đánh giá của tôi ({reviews.length})
            </h2>
          </div>
          {reviews.length === 0 ? (
            <Card className="p-5 text-sm text-ink-soft">
              Bạn chưa gửi đánh giá nào. Mở trang chi tiết một cơ sở để chia sẻ trải nghiệm.
            </Card>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {reviews.map((review) => {
                const location = LOCATIONS.find((loc) => loc.id === review.locationId)
                return (
                  <li key={review.id}>
                    <Card className="p-4">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        {location ? (
                          <Link
                            to="/locations/$locationId"
                            params={{ locationId: location.id }}
                            className="font-semibold text-ink"
                          >
                            {location.name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-ink">Cơ sở đã nhập</span>
                        )}
                        <span className="flex items-center gap-2 text-xs text-ink-soft">
                          <Badge
                            variant="outline"
                            className={
                              review.status === 'pending'
                                ? STATUS_STYLES.pending
                                : STATUS_STYLES.approved
                            }
                          >
                            {review.status === 'pending'
                              ? STATUS_LABEL.pending
                              : STATUS_LABEL.approved}
                          </Badge>
                          {formatDate(review.date)}
                        </span>
                      </div>
                      <div className="mb-1 flex items-center gap-2">
                        <Stars value={review.overall} />
                        <span className="text-sm font-semibold text-ink">
                          {review.overall.toFixed(1).replace('.', ',')}
                        </span>
                      </div>
                      <p className="m-0 text-sm text-ink">{review.text}</p>
                    </Card>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="contributions-heading">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={20} aria-hidden className="text-primary" />
            <h2 id="contributions-heading" className="m-0 text-xl font-semibold text-ink">
              Đóng góp của tôi ({contributions.length})
            </h2>
          </div>
          {contributions.length === 0 ? (
            <Card className="p-5 text-sm text-ink-soft">
              Bạn chưa gửi đề xuất nào.{' '}
              <Link to="/community" className="font-medium">
                Đề xuất địa điểm mới
              </Link>
              .
            </Card>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {contributions.map((item) => (
                <li key={item.id}>
                  <Card className="p-4">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-ink">{item.name}</strong>
                      <Badge variant="outline" className={STATUS_STYLES[item.status]}>
                        {STATUS_LABEL[item.status]}
                      </Badge>
                    </div>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {item.categories.map((category) => (
                        <CategoryBadge key={category} category={category} />
                      ))}
                    </div>
                    <p className="m-0 text-sm text-ink-soft">
                      {item.address} · {item.phone}
                    </p>
                    <p className="m-0 mt-1 text-xs text-ink-soft">
                      Gửi ngày {formatDate(item.submittedAt)} · Nguồn: {item.source}
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

const CATEGORIES_LABEL = {
  medical: 'Đơn vị y khoa',
  assessment: 'Đơn vị lượng giá',
  special: 'Giáo dục đặc biệt',
} as const
