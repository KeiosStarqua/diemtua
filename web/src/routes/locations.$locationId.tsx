import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Flag,
  Globe,
  MapPin,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { cn } from 'cn'
import { CategoryBadge, Stars, VerificationBadge, aggregateRating } from '../components/ui'
import { LOCATIONS, REVIEW_METRICS, type ReviewMetrics } from '../data/locations'
import { VERIFICATION } from '../lib/categories'
import { formatDate } from '../lib/geo'
import { useApp } from '../lib/store'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Checkbox } from '../components/ui/checkbox'
import { Label } from '../components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'

export const Route = createFileRoute('/locations/$locationId')({
  component: LocationDetail,
})

const SCORE_OPTIONS = [
  { value: 1, label: '1 — Rất thấp' },
  { value: 2, label: '2 — Thấp' },
  { value: 3, label: '3 — Trung bình' },
  { value: 4, label: '4 — Tốt' },
  { value: 5, label: '5 — Rất tốt' },
]

type Notice = { tone: 'success' | 'error'; message: string }

function NoticeAlert({ notice, className }: { notice: Notice; className?: string }) {
  const success = notice.tone === 'success'
  return (
    <Alert
      role={success ? 'status' : 'alert'}
      className={cn(
        'px-3 py-2.5',
        success ? 'border-success/30 bg-success/10' : 'border-error/30 bg-error/10',
        className,
      )}
    >
      {success ? (
        <CheckCircle2 size={18} aria-hidden className="text-success" />
      ) : (
        <AlertCircle size={18} aria-hidden className="text-error" />
      )}
      <AlertDescription className="text-ink">{notice.message}</AlertDescription>
    </Alert>
  )
}

function ScoreSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5">
        {label}
      </Label>
      <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
        <SelectTrigger id={id}>
          <SelectValue>
            {SCORE_OPTIONS.find((option) => option.value === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SCORE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={String(option.value)}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function LocationDetail() {
  const { locationId } = Route.useParams()
  const location = LOCATIONS.find((item) => item.id === locationId)
  const {
    user,
    savedIds,
    toggleSaved,
    reviews: storedReviews,
    addReview,
    addReport,
    verificationOverrides,
  } = useApp()

  const [reviewText, setReviewText] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [scores, setScores] = useState<ReviewMetrics>({
    quality: 4,
    communication: 4,
    environment: 4,
    transparency: 4,
  })
  const [reviewTextError, setReviewTextError] = useState('')
  const [reviewNotice, setReviewNotice] = useState<Notice | null>(null)
  const [reviewPending, setReviewPending] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('Thông tin liên hệ sai')
  const [reportDetails, setReportDetails] = useState('')
  const [reportNotice, setReportNotice] = useState<Notice | null>(null)
  const [reportPending, setReportPending] = useState(false)
  const [savePending, setSavePending] = useState(false)
  const [saveNotice, setSaveNotice] = useState<Notice | null>(null)

  const allReviews = useMemo(() => {
    if (!location) return []
    const mine = storedReviews.filter((review) => review.locationId === location.id)
    return [...mine, ...location.reviews]
  }, [location, storedReviews])

  if (!location) {
    return (
      <main className="mx-auto max-w-[720px] px-4 py-16 text-center sm:px-6">
        <MapPin size={32} aria-hidden className="mx-auto mb-4 text-primary" />
        <h1 className="mb-3 text-2xl font-semibold text-ink">
          Không tìm thấy cơ sở này
        </h1>
        <p className="mb-6 text-ink-soft">
          Cơ sở có thể đã được cập nhật hoặc đường dẫn không đúng.
        </p>
        <Button asChild>
          <Link to="/" className="no-underline">
            Quay lại bản đồ hỗ trợ
          </Link>
        </Button>
      </main>
    )
  }

  const saved = savedIds.includes(location.id)
  const verification = verificationOverrides[location.id] ?? location.verification
  const publishedReviews = allReviews.filter((review) => review.status !== 'pending')
  const rating = aggregateRating(publishedReviews)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`
  const phoneHref = `tel:${location.phone.replace(/\s+/g, '')}`

  const metricAverages = REVIEW_METRICS.map((metric) => {
    const values = publishedReviews.map((review) => review.metrics[metric.key])
    const avg =
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : 0
    return { ...metric, avg }
  })

  async function handleSaveToggle() {
    if (!location || savePending) return
    setSaveNotice(null)
    setSavePending(true)
    try {
      await toggleSaved(location.id)
    } catch (saveError) {
      setSaveNotice({
        tone: 'error',
        message:
          saveError instanceof Error ? saveError.message : 'Không lưu được địa điểm.',
      })
    } finally {
      setSavePending(false)
    }
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!location || reviewPending) return
    if (!user || reviewText.trim().length < 10) {
      setReviewTextError('Vui lòng nhập ít nhất 10 ký tự chia sẻ của bạn.')
      return
    }
    setReviewTextError('')
    setReviewNotice(null)
    setReviewPending(true)
    const overall =
      Math.round(
        ((scores.quality + scores.communication + scores.environment + scores.transparency) / 4) * 10,
      ) / 10
    try {
      await addReview({
        locationId: location.id,
        overall,
        metrics: {
          quality: scores.quality,
          communication: scores.communication,
          environment: scores.environment,
          transparency: scores.transparency,
        },
        text: reviewText,
        anonymous,
      })
      setReviewText('')
      setAnonymous(false)
      setReviewNotice({
        tone: 'success',
        message:
          'Đã gửi trải nghiệm của bạn. Đánh giá đang chờ kiểm duyệt và cơ sở có quyền phản hồi.',
      })
    } catch (submitError) {
      setReviewNotice({
        tone: 'error',
        message: submitError instanceof Error ? submitError.message : 'Không gửi được đánh giá.',
      })
    } finally {
      setReviewPending(false)
    }
  }

  async function handleReportSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!location || reportPending) return
    setReportNotice(null)
    setReportPending(true)
    try {
      await addReport({
        locationId: location.id,
        locationName: location.name,
        reason: reportReason,
        details: reportDetails,
      })
      setReportDetails('')
      setReportNotice({
        tone: 'success',
        message: 'Cảm ơn bạn đã báo cáo. Thông tin sẽ được quản trị viên kiểm tra lại.',
      })
    } catch (submitError) {
      setReportNotice({
        tone: 'error',
        message: submitError instanceof Error ? submitError.message : 'Không gửi được báo cáo.',
      })
    } finally {
      setReportPending(false)
    }
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium no-underline"
      >
        <ArrowLeft size={18} aria-hidden />
        Quay lại bản đồ hỗ trợ
      </Link>

      <section aria-labelledby="overview-heading" className="mb-6">
        <Card className="p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {location.categories.map((category) => (
              <CategoryBadge key={category} category={category} />
            ))}
            <VerificationBadge status={verification} />
          </div>
          <h1
            id="overview-heading"
            className="m-0 max-w-3xl text-[32px] leading-tight font-semibold break-words text-ink"
          >
            {location.name}
          </h1>
          <p className="mt-3 mb-0 max-w-3xl text-base text-ink-soft">
            {location.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
            {rating !== null ? (
              <span className="inline-flex items-center gap-2 font-semibold text-ink">
                <Stars value={rating} size={16} />
                {rating.toFixed(1).replace('.', ',')}
                <span className="font-normal text-ink-soft">
                  ({publishedReviews.length} đánh giá)
                </span>
              </span>
            ) : (
              <span>Chưa có đánh giá</span>
            )}
            <span className="inline-flex min-w-0 items-start gap-1.5">
              <MapPin size={16} aria-hidden className="mt-0.5 shrink-0" />
              <span className="break-words">
                {location.address}, {location.district}
              </span>
            </span>
            <span className="inline-flex min-w-0 items-start gap-1.5">
              <Clock size={16} aria-hidden className="mt-0.5 shrink-0" />
              <span className="break-words">{location.hours}</span>
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <a href={phoneHref} className="no-underline">
                <Phone size={18} aria-hidden />
                Liên hệ cơ sở
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
              >
                <Navigation size={18} aria-hidden />
                Chỉ đường
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-pressed={saved}
              aria-busy={savePending}
              disabled={savePending}
              className="aria-pressed:bg-primary-soft"
              onClick={handleSaveToggle}
            >
              {saved ? (
                <BookmarkCheck size={18} aria-hidden />
              ) : (
                <Bookmark size={18} aria-hidden />
              )}
              {savePending ? 'Đang lưu…' : saved ? 'Đã lưu địa điểm' : 'Lưu địa điểm'}
            </Button>
          </div>
          {saveNotice && <NoticeAlert notice={saveNotice} className="mt-3" />}
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="services-heading">
            <Card className="p-5 sm:p-6">
              <h2 id="services-heading" className="mt-0 mb-4 text-2xl font-semibold text-ink">
                Dịch vụ hỗ trợ
              </h2>
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                {location.services.map((service) => (
                  <li key={service} className="flex items-start gap-2 text-base text-ink">
                    <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                    <span className="min-w-0 break-words">{service}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section aria-labelledby="eligibility-heading">
            <Card className="p-5 sm:p-6">
              <h2
                id="eligibility-heading"
                className="mt-0 mb-4 text-2xl font-semibold text-ink"
              >
                Độ tuổi &amp; nhu cầu hỗ trợ
              </h2>
              <dl className="m-0 mb-4 flex flex-wrap gap-x-2 gap-y-1 text-base">
                <dt className="font-medium text-ink">Độ tuổi hỗ trợ:</dt>
                <dd className="m-0 text-ink">{location.ageLabel}</dd>
              </dl>
              <h3 className="mt-0 mb-2 text-xl font-semibold text-ink">
                Nhu cầu hỗ trợ thường gặp
              </h3>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {location.supportNeeds.map((need) => (
                  <li key={need} className="max-w-full">
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 text-sm font-medium whitespace-normal"
                    >
                      {need}
                    </Badge>
                  </li>
                ))}
              </ul>
              <p className="mt-3 mb-0 text-sm text-ink-soft">
                Thông tin mang tính tham khảo; cơ sở sẽ trao đổi cụ thể sau khi liên hệ.
              </p>
            </Card>
          </section>

          <section aria-labelledby="professionals-heading">
            <Card className="p-5 sm:p-6">
              <h2
                id="professionals-heading"
                className="mt-0 mb-4 flex items-center gap-2 text-2xl font-semibold text-ink"
              >
                <Users size={22} aria-hidden className="shrink-0 text-primary" />
                Đội ngũ chuyên môn
              </h2>
              <ul className="m-0 list-none divide-y divide-line p-0">
                {location.professionals.map((person) => (
                  <li key={person.name} className="py-3 first:pt-0 last:pb-0">
                    <p className="m-0 font-semibold break-words text-ink">{person.name}</p>
                    <p className="m-0 text-sm text-ink-soft">{person.role}</p>
                    {person.note && (
                      <p className="m-0 mt-1 text-sm text-ink-soft">{person.note}</p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section aria-labelledby="pricing-heading">
            <Card className="p-5 sm:p-6">
              <h2
                id="pricing-heading"
                className="mt-0 mb-4 flex items-center gap-2 text-2xl font-semibold text-ink"
              >
                <Wallet size={22} aria-hidden className="shrink-0 text-primary" />
                Chi phí tham khảo
              </h2>
              <p className="m-0 text-base text-ink">{location.price}</p>
              <p className="mt-2 mb-0 text-sm text-ink-soft">
                Chi phí có thể thay đổi. Hãy hỏi rõ báo giá và chính sách hoàn hủy trước khi
                đăng ký.
              </p>
            </Card>
          </section>

          <section aria-labelledby="reviews-heading">
            <Card className="p-5 sm:p-6">
              <h2 id="reviews-heading" className="mt-0 mb-1 text-2xl font-semibold text-ink">
                Trải nghiệm của phụ huynh
              </h2>
              <p className="mt-0 mb-4 max-w-prose text-sm text-ink-soft">
                Đánh giá được kiểm duyệt, cơ sở có quyền phản hồi. Điểm đánh giá không phải
                bằng chứng về hiệu quả điều trị.
              </p>

              {rating !== null && (
                <div className="mb-5 rounded-btn border border-line bg-background p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="text-3xl font-bold tabular-nums text-ink">
                      {rating.toFixed(1).replace('.', ',')}
                    </span>
                    <div>
                      <Stars value={rating} size={16} />
                      <p className="m-0 text-sm text-ink-soft">
                        {publishedReviews.length} đánh giá đã công bố
                      </p>
                    </div>
                  </div>
                  <dl className="m-0 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {metricAverages.map((metric) => (
                      <div
                        key={metric.key}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5 text-sm"
                      >
                        <dt className="m-0 min-w-0 break-words text-ink-soft">
                          {metric.label}
                        </dt>
                        <dd className="m-0 flex items-center gap-2">
                          <span
                            aria-hidden
                            className="h-2 w-20 overflow-hidden rounded-full bg-line sm:w-24"
                          >
                            <span
                              className="block h-full rounded-full bg-primary"
                              style={{ width: `${(metric.avg / 5) * 100}%` }}
                            />
                          </span>
                          <span className="w-8 text-right font-medium tabular-nums text-ink">
                            {metric.avg.toFixed(1).replace('.', ',')}
                          </span>
                          <span className="sr-only"> trên 5</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {allReviews.length === 0 ? (
                <p className="mt-0 mb-0 rounded-btn border border-dashed border-line bg-background p-4 text-sm text-ink-soft">
                  Chưa có đánh giá nào. Bạn có thể là người đầu tiên chia sẻ trải nghiệm.
                </p>
              ) : (
                <ul className="m-0 list-none divide-y divide-line border-t border-line p-0">
                  {allReviews.map((review) => (
                    <li key={review.id} className="py-4">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 font-semibold break-words text-ink">
                          {review.author}
                        </span>
                        <span className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                          {review.status === 'pending' && (
                            <Badge
                              variant="outline"
                              className="gap-1 border-warning/40 bg-warning/10 text-ink"
                            >
                              <Clock size={14} aria-hidden className="text-warning" />
                              Chờ kiểm duyệt
                            </Badge>
                          )}
                          <time dateTime={review.date}>{formatDate(review.date)}</time>
                        </span>
                      </div>
                      <div className="mb-2 flex items-center gap-2">
                        <Stars value={review.overall} />
                        <span className="text-sm font-semibold tabular-nums text-ink">
                          {review.overall.toFixed(1).replace('.', ',')}
                        </span>
                      </div>
                      <p className="m-0 text-sm leading-relaxed break-words whitespace-pre-line text-ink">
                        {review.text}
                      </p>
                      {review.providerReply && (
                        <div className="mt-3 rounded-btn bg-primary-soft p-3 text-sm">
                          <p className="m-0 mb-1 font-semibold text-primary-hover">
                            Phản hồi từ cơ sở
                          </p>
                          <p className="m-0 break-words whitespace-pre-line text-ink">
                            {review.providerReply}
                          </p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 border-t border-line pt-6">
                <h3 className="mt-0 mb-1 text-xl font-semibold text-ink">
                  Chia sẻ trải nghiệm của bạn
                </h3>
                <p className="mt-0 mb-4 text-sm text-ink-soft">
                  Giúp những phụ huynh khác có thêm thông tin để đưa ra quyết định.
                </p>

                {!user ? (
                  <div className="rounded-btn border border-line bg-background p-4">
                    <p className="m-0 text-sm text-ink">
                      Bạn cần đăng nhập để viết đánh giá. Khách vẫn có thể xem đánh giá và báo
                      cáo thông tin sai.
                    </p>
                    <Button asChild className="mt-3 w-full sm:w-auto">
                      <Link to="/account" className="no-underline">
                        Đăng nhập tài khoản phụ huynh
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} noValidate className="space-y-4">
                    <fieldset className="m-0 border-0 p-0">
                      <legend className="mb-2 p-0 text-sm font-medium text-ink">
                        Chấm điểm trải nghiệm
                      </legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <ScoreSelect
                          id="score-quality"
                          label="Chất lượng dịch vụ"
                          value={scores.quality}
                          onChange={(value) =>
                            setScores((prev) => ({ ...prev, quality: value }))
                          }
                        />
                        <ScoreSelect
                          id="score-communication"
                          label="Giao tiếp với phụ huynh"
                          value={scores.communication}
                          onChange={(value) =>
                            setScores((prev) => ({ ...prev, communication: value }))
                          }
                        />
                        <ScoreSelect
                          id="score-environment"
                          label="Môi trường dành cho trẻ"
                          value={scores.environment}
                          onChange={(value) =>
                            setScores((prev) => ({ ...prev, environment: value }))
                          }
                        />
                        <ScoreSelect
                          id="score-transparency"
                          label="Minh bạch chi phí"
                          value={scores.transparency}
                          onChange={(value) =>
                            setScores((prev) => ({ ...prev, transparency: value }))
                          }
                        />
                      </div>
                    </fieldset>

                    <div>
                      <Label htmlFor="review-text" className="mb-1.5">
                        Trải nghiệm của bạn
                      </Label>
                      <Textarea
                        id="review-text"
                        required
                        minLength={10}
                        value={reviewText}
                        aria-invalid={reviewTextError ? true : undefined}
                        aria-describedby={
                          reviewTextError
                            ? 'review-text-help review-text-error'
                            : 'review-text-help'
                        }
                        onChange={(event) => {
                          setReviewText(event.target.value)
                          if (reviewTextError) setReviewTextError('')
                        }}
                        placeholder="Điều gì đã phù hợp hoặc chưa phù hợp với gia đình bạn?"
                      />
                      <p id="review-text-help" className="mt-1.5 mb-0 text-xs text-ink-soft">
                        Tối thiểu 10 ký tự. Không nêu tên hoặc thông tin nhận dạng của trẻ.
                      </p>
                      {reviewTextError && (
                        <p
                          id="review-text-error"
                          role="alert"
                          className="mt-1.5 mb-0 flex items-start gap-1.5 text-sm font-medium text-error"
                        >
                          <AlertCircle size={16} aria-hidden className="mt-0.5 shrink-0" />
                          {reviewTextError}
                        </p>
                      )}
                    </div>

                    <div className="flex min-h-11 items-center gap-2">
                      <Checkbox
                        id="review-anonymous"
                        checked={anonymous}
                        onCheckedChange={(checked) => setAnonymous(checked === true)}
                      />
                      <Label
                        htmlFor="review-anonymous"
                        className="cursor-pointer py-2 text-sm leading-snug font-normal text-ink"
                      >
                        Không công khai tên của tôi
                      </Label>
                    </div>

                    <p className="m-0 flex items-start gap-2 rounded-btn bg-primary-soft px-3 py-2.5 text-xs leading-relaxed text-primary-hover">
                      <ShieldCheck size={16} aria-hidden className="mt-0.5 shrink-0" />
                      <span>
                        Không chia sẻ tên, hình ảnh, hồ sơ y tế hoặc thông tin nhận dạng trẻ.
                        Đánh giá sẽ được kiểm duyệt trước khi công bố.
                      </span>
                    </p>

                    {reviewNotice && <NoticeAlert notice={reviewNotice} />}

                    <Button type="submit" disabled={reviewPending} aria-busy={reviewPending}>
                      <Send size={18} aria-hidden />
                      {reviewPending ? 'Đang gửi…' : 'Gửi đánh giá'}
                    </Button>
                  </form>
                )}
              </div>
            </Card>
          </section>
        </div>

        <aside
          aria-label="Liên hệ, xác minh và báo cáo"
          className="min-w-0 space-y-4 lg:sticky lg:top-[88px] lg:self-start"
        >
          <section aria-labelledby="contact-heading">
            <Card className="p-5">
              <h2 id="contact-heading" className="mt-0 mb-3 text-2xl font-semibold text-ink">
                Liên hệ
              </h2>
              <ul className="m-0 list-none space-y-2 p-0 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span className="min-w-0 break-words text-ink">
                    {location.address}, {location.district}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={18} aria-hidden className="shrink-0 text-primary" />
                  <a href={phoneHref} className="inline-flex min-h-11 items-center break-all">
                    {location.phone}
                  </a>
                </li>
                {location.website && (
                  <li className="flex items-center gap-2">
                    <Globe size={18} aria-hidden className="shrink-0 text-primary" />
                    <a
                      href={location.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 min-w-0 items-center break-all"
                    >
                      {location.website.replace(/^https?:\/\//, '')}
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-2">
                  <Clock size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span className="min-w-0 break-words text-ink">{location.hours}</span>
                </li>
              </ul>
              <Button asChild variant="outline" className="mt-4 w-full">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-underline"
                >
                  <Navigation size={18} aria-hidden />
                  Mở chỉ đường
                </a>
              </Button>
            </Card>
          </section>

          <section aria-labelledby="verification-heading">
            <Card className="p-5">
              <h2
                id="verification-heading"
                className="mt-0 mb-3 text-2xl font-semibold text-ink"
              >
                Trạng thái thông tin
              </h2>
              <VerificationBadge status={verification} />
              <p className="mt-3 mb-3 text-sm leading-relaxed text-ink-soft">
                {VERIFICATION[verification].description}
              </p>
              <dl className="m-0 space-y-1 text-sm text-ink-soft">
                <div>
                  <dt className="inline font-medium text-ink">Nguồn: </dt>
                  <dd className="m-0 inline break-words">{location.source}</dd>
                </div>
                {location.verifiedAt && (
                  <div>
                    <dt className="inline font-medium text-ink">Kiểm tra gần nhất: </dt>
                    <dd className="m-0 inline">{formatDate(location.verifiedAt)}</dd>
                  </div>
                )}
              </dl>
            </Card>
          </section>

          <section aria-labelledby="report-heading">
            <Card className="p-5">
              <h2
                id="report-heading"
                className="mt-0 mb-2 flex items-center gap-2 text-2xl font-semibold text-ink"
              >
                <Flag size={20} aria-hidden className="shrink-0 text-warning" />
                Báo cáo thông tin sai
              </h2>
              <p className="mt-0 mb-3 text-sm text-ink-soft">
                Không cần đăng nhập. Báo cáo của bạn giúp cộng đồng cập nhật thông tin chính
                xác.
              </p>
              {!reportOpen ? (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setReportOpen(true)
                    setReportNotice(null)
                  }}
                >
                  Báo cáo thông tin sai
                </Button>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-3">
                  <div>
                    <Label htmlFor="report-reason" className="mb-1.5">
                      Lý do
                    </Label>
                    <Select value={reportReason} onValueChange={setReportReason}>
                      <SelectTrigger id="report-reason">
                        <SelectValue>{reportReason}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Thông tin liên hệ sai">
                          Thông tin liên hệ sai
                        </SelectItem>
                        <SelectItem value="Địa chỉ hoặc giờ làm việc đã thay đổi">
                          Địa chỉ hoặc giờ làm việc đã thay đổi
                        </SelectItem>
                        <SelectItem value="Cơ sở không còn hoạt động">
                          Cơ sở không còn hoạt động
                        </SelectItem>
                        <SelectItem value="Loại dịch vụ không đúng">
                          Loại dịch vụ không đúng
                        </SelectItem>
                        <SelectItem value="Lý do khác">Lý do khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="report-details" className="mb-1.5">
                      Chi tiết thêm
                    </Label>
                    <Textarea
                      id="report-details"
                      value={reportDetails}
                      aria-describedby="report-details-help"
                      onChange={(event) => setReportDetails(event.target.value)}
                      placeholder="Mô tả ngắn thông tin bạn cho là chưa đúng"
                    />
                    <p id="report-details-help" className="mt-1.5 mb-0 text-xs text-ink-soft">
                      Không nhập tên, hình ảnh hoặc hồ sơ y tế của trẻ.
                    </p>
                  </div>
                  {reportNotice && <NoticeAlert notice={reportNotice} />}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={reportPending}
                      aria-busy={reportPending}
                    >
                      {reportPending ? 'Đang gửi…' : 'Gửi báo cáo'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setReportOpen(false)}
                      disabled={reportPending}
                    >
                      Đóng
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </section>
        </aside>
      </div>
    </main>
  )
}
