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
        <div className="card p-6 sm:p-8">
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
            <label htmlFor="login-name" className="block text-sm">
              <span className="mb-1 block font-medium text-ink">Tên hiển thị</span>
              <input
                id="login-name"
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ví dụ: Chị Lan"
                autoComplete="nickname"
              />
            </label>

            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 p-0 text-sm font-medium text-ink">
                Vai trò (bản demo)
              </legend>
              <div className="flex flex-wrap gap-2">
                {(['parent', 'admin'] as UserRole[]).map((item) => (
                  <label
                    key={item}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-btn border px-3 text-sm ${
                      role === item
                        ? 'border-primary bg-primary-soft font-semibold text-primary-hover'
                        : 'border-line text-ink-soft'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={item}
                      checked={role === item}
                      onChange={() => setRole(item)}
                      className="accent-primary"
                    />
                    {ROLE_LABEL[item]}
                  </label>
                ))}
              </div>
            </fieldset>

            {loginError && (
              <p role="alert" className="m-0 text-sm text-error">
                {loginError}
              </p>
            )}

            <p className="m-0 rounded-btn bg-primary-soft p-3 text-xs leading-relaxed text-primary-hover">
              Đây là đăng nhập mô phỏng cho bản demo, lưu trong trình duyệt của bạn. Không nhập
              thông tin cá nhân thật của trẻ hay hồ sơ y tế.
            </p>

            <button type="submit" className="btn btn-primary w-full">
              Đăng nhập
            </button>
          </form>
        </div>
      </main>
    )
  }

  const savedLocations = LOCATIONS.filter((location) => savedIds.includes(location.id))

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <header className="card mb-6 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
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
        <button type="button" className="btn btn-secondary text-sm" onClick={logout}>
          <LogOut size={16} aria-hidden />
          Đăng xuất
        </button>
      </header>

      {user.role === 'admin' && (
        <div className="mb-6 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="moderation-heading">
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
                  <li key={item.id} className="rounded-card border border-line p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-ink">{item.name}</strong>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[item.status]}`}
                      >
                        {STATUS_LABEL[item.status]}
                      </span>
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
                        <button
                          type="button"
                          className="btn btn-primary min-h-10 px-3 py-1.5 text-sm"
                          onClick={() => moderateContribution(item.id, 'approved')}
                        >
                          <CheckCircle2 size={16} aria-hidden />
                          Duyệt và công bố
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary min-h-10 px-3 py-1.5 text-sm"
                          onClick={() => moderateContribution(item.id, 'rejected')}
                        >
                          <XCircle size={16} aria-hidden />
                          Từ chối
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="verify-heading">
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
                return (
                  <li
                    key={location.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line p-3"
                  >
                    <div>
                      <p className="m-0 text-sm font-semibold text-ink">{location.name}</p>
                      <p className="m-0 text-xs text-ink-soft">{location.district}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <VerificationBadge status={current} showHelp={false} />
                      <label className="text-xs">
                        <span className="sr-only">
                          Trạng thái xác minh cho {location.name}
                        </span>
                        <select
                          className="select min-h-10 py-1.5 text-sm"
                          value={current}
                          onChange={(event) =>
                            setVerification(
                              location.id,
                              event.target.value as VerificationStatus,
                            )
                          }
                        >
                          {(Object.keys(VERIFICATION) as VerificationStatus[]).map(
                            (status) => (
                              <option key={status} value={status}>
                                {VERIFICATION[status].label}
                              </option>
                            ),
                          )}
                        </select>
                      </label>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="reports-heading">
            <h2 id="reports-heading" className="mt-0 mb-3 text-xl font-semibold text-ink">
              Báo cáo thông tin sai
            </h2>
            {reports.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Chưa có báo cáo nào.</p>
            ) : (
              <ul className="m-0 list-none space-y-3 p-0">
                {reports.map((report) => (
                  <li key={report.id} className="rounded-card border border-line p-3 text-sm">
                    <p className="m-0 font-semibold text-ink">{report.locationName}</p>
                    <p className="m-0 text-ink-soft">
                      {report.reason} · {formatDate(report.submittedAt)}
                    </p>
                    {report.details && <p className="m-0 mt-1 text-ink">{report.details}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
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
            <div className="card p-5 text-sm text-ink-soft">
              Chưa có địa điểm nào được lưu.{' '}
              <Link to="/" className="font-medium">
                Khám phá bản đồ hỗ trợ
              </Link>{' '}
              và nhấn biểu tượng đánh dấu để lưu lại.
            </div>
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
            <div className="card p-5 text-sm text-ink-soft">
              Bạn chưa gửi đánh giá nào. Mở trang chi tiết một cơ sở để chia sẻ trải nghiệm.
            </div>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {reviews.map((review) => {
                const location = LOCATIONS.find((loc) => loc.id === review.locationId)
                return (
                  <li key={review.id} className="card p-4">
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
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                            review.status === 'pending'
                              ? STATUS_STYLES.pending
                              : STATUS_STYLES.approved
                          }`}
                        >
                          {review.status === 'pending'
                            ? STATUS_LABEL.pending
                            : STATUS_LABEL.approved}
                        </span>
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
            <div className="card p-5 text-sm text-ink-soft">
              Bạn chưa gửi đề xuất nào.{' '}
              <Link to="/community" className="font-medium">
                Đề xuất địa điểm mới
              </Link>
              .
            </div>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {contributions.map((item) => (
                <li key={item.id} className="card p-4">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-ink">{item.name}</strong>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[item.status]}`}
                    >
                      {STATUS_LABEL[item.status]}
                    </span>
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
