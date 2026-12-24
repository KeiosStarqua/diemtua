import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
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
  Users,
  Wallet,
} from 'lucide-react'
import { CategoryBadge, Stars, VerificationBadge, aggregateRating } from '../components/ui'
import {
  LOCATIONS,
  REVIEW_METRICS,
  type ReviewMetrics,
} from '../data/locations'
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
  const [scores, setScores] = useState<ReviewMetrics & { overall: number }>({
    quality: 4,
    communication: 4,
    environment: 4,
    transparency: 4,
    overall: 4,
  })
  const [reviewNotice, setReviewNotice] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('Thông tin liên hệ sai')
  const [reportDetails, setReportDetails] = useState('')
  const [reportNotice, setReportNotice] = useState('')

  const allReviews = useMemo(() => {
    if (!location) return []
    const mine = storedReviews.filter((review) => review.locationId === location.id)
    return [...mine, ...location.reviews]
  }, [location, storedReviews])

  if (!location) {
    return (
      <main className="mx-auto max-w-[720px] px-4 py-16 text-center">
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

  const metricAverages = REVIEW_METRICS.map((metric) => {
    const values = publishedReviews.map((review) => review.metrics[metric.key])
    const avg =
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : 0
    return { ...metric, avg }
  })

  async function handleReviewSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || reviewText.trim().length < 10) {
      setReviewNotice('Vui lòng nhập ít nhất 10 ký tự chia sẻ của bạn.')
      return
    }
    const overall =
      Math.round(
        ((scores.quality + scores.communication + scores.environment + scores.transparency) / 4) * 10,
      ) / 10
    try {
      await addReview({
        locationId: location!.id,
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
      setReviewNotice(
        'Đã gửi trải nghiệm của bạn. Đánh giá đang chờ kiểm duyệt và cơ sở có quyền phản hồi.',
      )
    } catch (submitError) {
      setReviewNotice(
        submitError instanceof Error ? submitError.message : 'Không gửi được đánh giá.',
      )
    }
  }

  async function handleReportSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!location) return
    try {
      await addReport({
        locationId: location.id,
        locationName: location.name,
        reason: reportReason,
        details: reportDetails,
      })
      setReportDetails('')
      setReportNotice('Cảm ơn bạn đã báo cáo. Thông tin sẽ được quản trị viên kiểm tra lại.')
    } catch (submitError) {
      setReportNotice(
        submitError instanceof Error ? submitError.message : 'Không gửi được báo cáo.',
      )
    }
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
      <Link
        to="/"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium no-underline"
      >
        <ArrowLeft size={18} aria-hidden />
        Quay lại bản đồ hỗ trợ
      </Link>

      <Card className="mb-6 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {location.categories.map((category) => (
            <CategoryBadge key={category} category={category} />
          ))}
          <VerificationBadge status={verification} />
        </div>
        <h1 className="m-0 max-w-3xl text-[32px] leading-tight font-semibold text-ink">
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
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={16} aria-hidden />
            {location.address}, {location.district}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={16} aria-hidden />
            {location.hours}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <a href={`tel:${location.phone.replace(/\s+/g, '')}`} className="no-underline">
              <Phone size={18} aria-hidden />
              Liên hệ cơ sở
            </a>
          </Button>
          <Button asChild variant="outline">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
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
            className="aria-pressed:bg-primary-soft"
            onClick={() => toggleSaved(location.id)}
          >
            {saved ? (
              <BookmarkCheck size={18} aria-hidden />
            ) : (
              <Bookmark size={18} aria-hidden />
            )}
            {saved ? 'Đã lưu địa điểm' : 'Lưu địa điểm'}
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card role="region" aria-labelledby="services-heading" className="p-5 sm:p-6">
            <h2 id="services-heading" className="mt-0 mb-3 text-xl font-semibold text-ink">
              Dịch vụ hỗ trợ
            </h2>
            <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
              {location.services.map((service) => (
                <li key={service} className="flex items-start gap-2 text-base text-ink">
                  <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  {service}
                </li>
              ))}
            </ul>
          </Card>

          <Card role="region" aria-labelledby="eligibility-heading" className="p-5 sm:p-6">
            <h2 id="eligibility-heading" className="mt-0 mb-3 text-xl font-semibold text-ink">
              Độ tuổi &amp; nhu cầu hỗ trợ
            </h2>
            <p className="mt-0 mb-3 text-base text-ink">
              <span className="font-medium">Độ tuổi hỗ trợ:</span> {location.ageLabel}
            </p>
            <p className="mt-0 mb-2 text-sm font-medium text-ink">
              Nhu cầu hỗ trợ thường gặp
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {location.supportNeeds.map((need) => (
                <li key={need}>
                  <Badge
                    variant="secondary"
                    className="bg-primary-soft px-3 py-1 text-sm font-medium text-primary-hover"
                  >
                    {need}
                  </Badge>
                </li>
              ))}
            </ul>
            <p className="mt-3 mb-0 text-xs text-ink-soft">
              Thông tin mang tính tham khảo; cơ sở sẽ trao đổi cụ thể sau khi liên hệ.
            </p>
          </Card>

          <Card role="region" aria-labelledby="professionals-heading" className="p-5 sm:p-6">
            <h2
              id="professionals-heading"
              className="mt-0 mb-3 flex items-center gap-2 text-xl font-semibold text-ink"
            >
              <Users size={20} aria-hidden className="text-primary" />
              Đội ngũ chuyên môn
            </h2>
            <ul className="m-0 list-none space-y-3 p-0">
              {location.professionals.map((person) => (
                <li key={person.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
                  <p className="m-0 font-semibold text-ink">{person.name}</p>
                  <p className="m-0 text-sm text-ink-soft">{person.role}</p>
                  {person.note && <p className="m-0 mt-1 text-sm text-ink-soft">{person.note}</p>}
                </li>
              ))}
            </ul>
          </Card>

          <Card role="region" aria-labelledby="pricing-heading" className="p-5 sm:p-6">
            <h2
              id="pricing-heading"
              className="mt-0 mb-3 flex items-center gap-2 text-xl font-semibold text-ink"
            >
              <Wallet size={20} aria-hidden className="text-primary" />
              Chi phí tham khảo
            </h2>
            <p className="m-0 text-base text-ink">{location.price}</p>
            <p className="mt-2 mb-0 text-xs text-ink-soft">
              Chi phí có thể thay đổi. Hãy hỏi rõ báo giá và chính sách hoàn hủy trước khi đăng ký.
            </p>
          </Card>

          <Card role="region" aria-labelledby="reviews-heading" className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="reviews-heading" className="m-0 text-xl font-semibold text-ink">
                  Trải nghiệm của phụ huynh
                </h2>
                <p className="mt-1 mb-0 text-sm text-ink-soft">
                  Đánh giá được kiểm duyệt, cơ sở có quyền phản hồi. Điểm đánh giá không phải
                  bằng chứng về hiệu quả điều trị.
                </p>
              </div>
            </div>

            {rating !== null && (
              <Card className="mb-5 border-line bg-background p-4">
                <div className="mb-3 flex items-center gap-3">
                  <span className="text-3xl font-bold text-ink">
                    {rating.toFixed(1).replace('.', ',')}
                  </span>
                  <div>
                    <Stars value={rating} size={16} />
                    <p className="m-0 text-xs text-ink-soft">
                      {publishedReviews.length} đánh giá đã công bố
                    </p>
                  </div>
                </div>
                <dl className="m-0 grid gap-2 sm:grid-cols-2">
                  {metricAverages.map((metric) => (
                    <div key={metric.key} className="flex items-center gap-2 text-sm">
                      <dt className="m-0 w-44 shrink-0 text-ink-soft">{metric.label}</dt>
                      <dd className="m-0 flex flex-1 items-center gap-2">
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                          <span
                            className="block h-full rounded-full bg-primary"
                            style={{ width: `${(metric.avg / 5) * 100}%` }}
                          />
                        </span>
                        <span className="w-8 text-right font-medium text-ink">
                          {metric.avg.toFixed(1).replace('.', ',')}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            )}

            {allReviews.length === 0 ? (
              <p className="mt-0 mb-5 text-sm text-ink-soft">
                Chưa có đánh giá nào. Bạn có thể là người đầu tiên chia sẻ trải nghiệm.
              </p>
            ) : (
              <ul className="m-0 mb-6 list-none space-y-4 p-0">
                {allReviews.map((review) => (
                  <li key={review.id}>
                    <Card className="p-4">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-ink">{review.author}</span>
                        <span className="flex items-center gap-2 text-xs text-ink-soft">
                          {review.status === 'pending' && (
                            <Badge
                              variant="outline"
                              className="border-warning/30 bg-warning/10 text-warning"
                            >
                              Chờ kiểm duyệt
                            </Badge>
                          )}
                          {formatDate(review.date)}
                        </span>
                      </div>
                      <div className="mb-2 flex items-center gap-2">
                        <Stars value={review.overall} />
                        <span className="text-sm font-semibold text-ink">
                          {review.overall.toFixed(1).replace('.', ',')}
                        </span>
                      </div>
                      <p className="m-0 text-sm leading-relaxed text-ink">{review.text}</p>
                      {review.providerReply && (
                        <Card className="mt-3 gap-1 rounded-btn border-transparent bg-primary-soft p-3 text-sm">
                          <p className="m-0 mb-1 font-semibold text-primary-hover">
                            Phản hồi từ cơ sở
                          </p>
                          <p className="m-0 text-ink">{review.providerReply}</p>
                        </Card>
                      )}
                    </Card>
                  </li>
                ))}
              </ul>
            )}

            <Card className="border-line bg-background p-4 sm:p-5">
              <h3 className="mt-0 mb-1 text-lg font-semibold text-ink">
                Chia sẻ trải nghiệm của bạn
              </h3>
              <p className="mt-0 mb-4 text-sm text-ink-soft">
                Giúp những phụ huynh khác có thêm thông tin để đưa ra quyết định.
              </p>

              {!user ? (
                <Card className="gap-3 rounded-btn border-line bg-surface p-4">
                  <p className="m-0 text-sm text-ink">
                    Bạn cần đăng nhập để viết đánh giá. Khách vẫn có thể xem đánh giá và báo cáo
                    thông tin sai.
                  </p>
                  <Button asChild className="self-start text-sm">
                    <Link to="/account" className="no-underline">
                      Đăng nhập tài khoản phụ huynh
                    </Link>
                  </Button>
                </Card>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ScoreSelect
                      id="score-quality"
                      label="Chất lượng dịch vụ"
                      value={scores.quality}
                      onChange={(value) => setScores((prev) => ({ ...prev, quality: value }))}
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

                  <div>
                    <Label htmlFor="review-text" className="mb-1.5">
                      Trải nghiệm của bạn
                    </Label>
                    <Textarea
                      id="review-text"
                      required
                      minLength={10}
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                      placeholder="Điều gì đã phù hợp hoặc chưa phù hợp với gia đình bạn?"
                    />
                  </div>

                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="review-anonymous"
                      checked={anonymous}
                      onCheckedChange={(checked) => setAnonymous(checked === true)}
                      className="mt-1"
                    />
                    <Label
                      htmlFor="review-anonymous"
                      className="cursor-pointer items-start leading-snug font-normal text-ink"
                    >
                      Không công khai tên của tôi
                    </Label>
                  </div>

                  <Alert
                    role="note"
                    className="border-transparent bg-primary-soft px-3 py-2.5 text-primary-hover"
                  >
                    <AlertDescription className="text-xs leading-relaxed text-primary-hover">
                      Không chia sẻ tên, hình ảnh, hồ sơ y tế hoặc thông tin nhận dạng trẻ. Đánh
                      giá sẽ được kiểm duyệt trước khi công bố.
                    </AlertDescription>
                  </Alert>

                  {reviewNotice && (
                    <Alert
                      role="status"
                      className="border-line bg-surface px-3 py-2 text-ink"
                    >
                      <AlertDescription className="text-ink">
                        {reviewNotice}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit">
                    <Send size={18} aria-hidden />
                    Gửi đánh giá
                  </Button>
                </form>
              )}
            </Card>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card role="region" aria-labelledby="contact-heading" className="p-5">
            <h2 id="contact-heading" className="mt-0 mb-3 text-lg font-semibold text-ink">
              Liên hệ
            </h2>
            <ul className="m-0 list-none space-y-3 p-0 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                <span className="text-ink">
                  {location.address}, {location.district}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Phone size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                <a href={`tel:${location.phone.replace(/\s+/g, '')}`} className="text-ink">
                  {location.phone}
                </a>
              </li>
              {location.website && (
                <li className="flex items-start gap-2">
                  <Globe size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <a
                    href={location.website}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-ink"
                  >
                    {location.website.replace(/^https?:\/\//, '')}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Clock size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                <span className="text-ink">{location.hours}</span>
              </li>
            </ul>
            <Button asChild variant="outline" className="mt-4 w-full text-sm">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="no-underline"
              >
                <Navigation size={16} aria-hidden />
                Mở chỉ đường
              </a>
            </Button>
          </Card>

          <Card role="region" aria-labelledby="verification-heading" className="p-5">
            <h2
              id="verification-heading"
              className="mt-0 mb-3 text-lg font-semibold text-ink"
            >
              Trạng thái thông tin
            </h2>
            <VerificationBadge status={verification} />
            <p className="mt-3 mb-2 text-sm leading-relaxed text-ink-soft">
              {VERIFICATION[verification].description}
            </p>
            <p className="m-0 text-xs text-ink-soft">
              <span className="font-medium">Nguồn:</span> {location.source}
            </p>
            {location.verifiedAt && (
              <p className="mt-1 mb-0 text-xs text-ink-soft">
                <span className="font-medium">Kiểm tra gần nhất:</span>{' '}
                {formatDate(location.verifiedAt)}
              </p>
            )}
          </Card>

          <Card role="region" aria-labelledby="report-heading" className="p-5">
            <h2 id="report-heading" className="mt-0 mb-2 flex items-center gap-2 text-lg font-semibold text-ink">
              <Flag size={18} aria-hidden className="text-warning" />
              Báo cáo thông tin sai
            </h2>
            <p className="mt-0 mb-3 text-sm text-ink-soft">
              Không cần đăng nhập. Báo cáo của bạn giúp cộng đồng cập nhật thông tin chính xác.
            </p>
            {!reportOpen ? (
              <Button
                type="button"
                variant="outline"
                className="w-full text-sm"
                onClick={() => {
                  setReportOpen(true)
                  setReportNotice('')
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
                      <SelectItem value="Thông tin liên hệ sai">Thông tin liên hệ sai</SelectItem>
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
                    onChange={(event) => setReportDetails(event.target.value)}
                    placeholder="Mô tả ngắn thông tin bạn cho là chưa đúng"
                  />
                </div>
                {reportNotice && (
                  <Alert
                    role="status"
                    className="border-success/30 bg-success/10 px-3 py-2 text-success"
                  >
                    <AlertDescription className="font-medium text-success">
                      {reportNotice}
                    </AlertDescription>
                  </Alert>
                )}
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 text-sm">
                    Gửi báo cáo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-sm"
                    onClick={() => setReportOpen(false)}
                  >
                    Đóng
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </aside>
      </div>
    </main>
  )
}
