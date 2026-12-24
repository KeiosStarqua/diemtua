import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import {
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
import { CategoryBadge, Stars, VerificationBadge, aggregateRating } from '../components/ui'
import { REVIEW_METRICS, type ReviewMetrics } from '@diemtua/core/data/locations'
import { VERIFICATION } from '@diemtua/core/lib/categories'
import { formatDate } from '@diemtua/core/lib/geo'
import { useApp } from '../lib/store'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Accordion } from '../components/arc/accordion/accordion'
import { Alert } from '../components/arc/alert/alert'
import { Avatar } from '../components/arc/avatar/avatar'
import { Badge as ArcBadge } from '../components/arc/badge/badge'
import { Breadcrumb } from '../components/arc/breadcrumb/breadcrumb'
import { Checkbox as ArcCheckbox } from '../components/arc/checkbox/checkbox'
import { CopyButton } from '../components/arc/copy-button/copy-button'
import { Dialog, DialogContent, DialogTrigger } from '../components/arc/dialog/dialog'
import { ExpandableText } from '../components/arc/expandable-text/expandable-text'
import { FormField } from '../components/arc/form-field/form-field'
import { RadioCards } from '../components/arc/radio-cards/radio-cards'
import { Rating } from '../components/arc/rating/rating'
import { StatusDot } from '../components/arc/status-dot/status-dot'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/arc/tabs/tabs'
import { Textarea as ArcTextarea } from '../components/arc/textarea/textarea'
import { useToastStack } from '../components/arc/toast-stack/toast-stack'

export const Route = createFileRoute('/locations/$locationId')({
  component: LocationDetail,
})

const RATING_LABELS = ['Rất thấp', 'Thấp', 'Trung bình', 'Tốt', 'Rất tốt'] as const
const MAX_REVIEW_LENGTH = 3000
const MAX_REPORT_DETAILS_LENGTH = 2000

const REPORT_REASONS = [
  'Thông tin liên hệ sai',
  'Địa chỉ hoặc giờ làm việc đã thay đổi',
  'Cơ sở không còn hoạt động',
  'Loại dịch vụ không đúng',
  'Lý do khác',
] as const
const REPORT_REASON_OPTIONS = REPORT_REASONS.map((reason) => ({
  value: reason,
  label: reason,
}))

type Notice = { tone: 'success' | 'error'; title: string; message: string }

function NoticeAlert({ notice, className }: { notice: Notice; className?: string }) {
  return (
    <Alert
      tone={notice.tone === 'success' ? 'success' : 'danger'}
      title={notice.title}
      className={className}
    >
      {notice.message}
    </Alert>
  )
}

function LocationDetail() {
  const { locationId } = Route.useParams()
  const {
    locations,
    ready,
    user,
    savedIds,
    toggleSaved,
    reviews: storedReviews,
    addReview,
    addReport,
    verificationOverrides,
  } = useApp()
  const location = locations.find((item) => item.id === locationId)
  const { toast } = useToastStack()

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
  const reviewTextRef = useRef<HTMLTextAreaElement>(null)

  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0])
  const [reportDetails, setReportDetails] = useState('')
  const [reportDetailsError, setReportDetailsError] = useState('')
  const [reportNotice, setReportNotice] = useState<Notice | null>(null)
  const [reportPending, setReportPending] = useState(false)
  const reportDetailsRef = useRef<HTMLTextAreaElement>(null)

  const [savePending, setSavePending] = useState(false)
  const [saveNotice, setSaveNotice] = useState<Notice | null>(null)

  const allReviews = useMemo(() => {
    if (!location) return []
    return storedReviews.filter((review) => review.locationId === location.id)
  }, [location, storedReviews])

  if (!ready) {
    return (
      <main className="mx-auto max-w-[720px] px-4 py-16 text-center sm:px-6">
        <p role="status" className="m-0 text-ink-soft">
          Đang tải thông tin cơ sở…
        </p>
      </main>
    )
  }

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
  const fullAddress = `${location.address}, ${location.district}`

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
      if (user) {
        toast({
          type: 'success',
          title: saved ? 'Đã bỏ lưu địa điểm' : 'Đã lưu địa điểm',
          description: location.name,
        })
      }
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : 'Không lưu được địa điểm.'
      setSaveNotice({ tone: 'error', title: 'Không lưu được địa điểm', message })
      toast({ type: 'error', title: 'Không lưu được địa điểm', description: message })
    } finally {
      setSavePending(false)
    }
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!location || reviewPending) return
    if (!user || reviewText.trim().length < 10) {
      setReviewTextError('Vui lòng nhập ít nhất 10 ký tự chia sẻ của bạn.')
      reviewTextRef.current?.focus()
      return
    }
    if (reviewText.trim().length > MAX_REVIEW_LENGTH) {
      setReviewTextError(`Chia sẻ tối đa ${MAX_REVIEW_LENGTH} ký tự.`)
      reviewTextRef.current?.focus()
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
      const message =
        'Đã gửi trải nghiệm của bạn. Đánh giá đang chờ kiểm duyệt và cơ sở có quyền phản hồi.'
      setReviewNotice({ tone: 'success', title: 'Đã gửi đánh giá', message })
      toast({
        type: 'success',
        title: 'Đã gửi đánh giá',
        description: 'Đánh giá đang chờ kiểm duyệt và cơ sở có quyền phản hồi.',
      })
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'Không gửi được đánh giá.'
      setReviewNotice({ tone: 'error', title: 'Không gửi được đánh giá', message })
      toast({ type: 'error', title: 'Không gửi được đánh giá', description: message })
    } finally {
      setReviewPending(false)
    }
  }

  function handleReportOpenChange(next: boolean) {
    if (!next && reportPending) return
    setReportOpen(next)
    if (next) {
      setReportNotice(null)
    } else {
      setReportNotice(null)
      setReportDetailsError('')
    }
  }

  async function handleReportSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!location || reportPending) return
    if (reportDetails.trim().length > MAX_REPORT_DETAILS_LENGTH) {
      setReportDetailsError(`Chi tiết thêm tối đa ${MAX_REPORT_DETAILS_LENGTH} ký tự.`)
      reportDetailsRef.current?.focus()
      return
    }
    setReportDetailsError('')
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
      const message = 'Cảm ơn bạn đã báo cáo. Thông tin sẽ được quản trị viên kiểm tra lại.'
      setReportNotice({ tone: 'success', title: 'Đã gửi báo cáo', message })
      toast({
        type: 'success',
        title: 'Đã gửi báo cáo',
        description: 'Quản trị viên sẽ kiểm tra lại thông tin.',
      })
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'Không gửi được báo cáo.'
      setReportNotice({ tone: 'error', title: 'Không gửi được báo cáo', message })
      toast({ type: 'error', title: 'Không gửi được báo cáo', description: message })
    } finally {
      setReportPending(false)
    }
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4">
        <Breadcrumb
          ariaLabel="Đường dẫn trang"
          items={[
            { label: 'Bản đồ hỗ trợ', href: '/' },
            { label: location.name },
          ]}
        />
      </div>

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
              <span className="break-words">{fullAddress}</span>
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
        <div className="min-w-0">
          <Tabs defaultValue="info" className="min-w-0">
            <TabsList aria-label="Nội dung chi tiết cơ sở">
              <TabsTrigger value="info">Thông tin chung</TabsTrigger>
              <TabsTrigger value="specialty">Chuyên môn &amp; chi phí</TabsTrigger>
              <TabsTrigger value="reviews">Đánh giá</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-6">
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
                        <ArcBadge tone="neutral" size="md">
                          {need}
                        </ArcBadge>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 mb-0 text-sm text-ink-soft">
                    Thông tin mang tính tham khảo; cơ sở sẽ trao đổi cụ thể sau khi liên hệ.
                  </p>
                </Card>
              </section>
            </TabsContent>

            <TabsContent value="specialty" className="space-y-6">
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
            </TabsContent>

            <TabsContent value="reviews">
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
                      <ul className="m-0 grid list-none gap-x-6 gap-y-3 p-0 sm:grid-cols-2">
                        {metricAverages.map((metric) => (
                          <li
                            key={metric.key}
                            className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1"
                          >
                            <Rating
                              label={metric.label}
                              value={metric.avg}
                              readOnly
                              allowHalf
                              showValue={false}
                              size="sm"
                              className="min-w-0"
                            />
                            <span
                              aria-hidden="true"
                              className="text-sm font-medium tabular-nums text-ink"
                            >
                              {metric.avg.toFixed(1).replace('.', ',')}
                            </span>
                          </li>
                        ))}
                      </ul>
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
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-2">
                              <Avatar
                                name={review.author}
                                size="sm"
                                aria-hidden="true"
                                className="shrink-0"
                              />
                              <span className="min-w-0 font-semibold break-words text-ink">
                                {review.author}
                              </span>
                            </span>
                            <span className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                              {review.status === 'pending' && (
                                <StatusDot
                                  status="pending"
                                  label="Chờ kiểm duyệt"
                                  tone="warning"
                                  shape="ring"
                                  size="sm"
                                />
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
                          <ExpandableText
                            lines={4}
                            moreLabel="Xem thêm"
                            lessLabel="Thu gọn"
                          >
                            <span className="whitespace-pre-line text-ink">{review.text}</span>
                          </ExpandableText>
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
                          <div className="grid gap-4 sm:grid-cols-2">
                            {REVIEW_METRICS.map((metric) => (
                              <Rating
                                key={metric.key}
                                label={metric.label}
                                value={scores[metric.key]}
                                onChange={(value) =>
                                  setScores((prev) => ({ ...prev, [metric.key]: value }))
                                }
                                max={5}
                                allowClear={false}
                                showValue
                                valueLabels={RATING_LABELS}
                                size="sm"
                              />
                            ))}
                          </div>
                        </fieldset>

                        <FormField
                          label="Trải nghiệm của bạn"
                          hint="Tối thiểu 10 ký tự. Không nêu tên hoặc thông tin nhận dạng của trẻ."
                          error={reviewTextError || undefined}
                          maxLength={MAX_REVIEW_LENGTH}
                          count={reviewText.length}
                        >
                          <ArcTextarea
                            id="review-text"
                            ref={reviewTextRef}
                            label=""
                            required
                            value={reviewText}
                            onChange={(event) => {
                              setReviewText(event.target.value)
                              if (reviewTextError) setReviewTextError('')
                            }}
                            placeholder="Điều gì đã phù hợp hoặc chưa phù hợp với gia đình bạn?"
                          />
                        </FormField>

                        <div className="flex min-h-11 items-center">
                          <ArcCheckbox
                            id="review-anonymous"
                            label="Không công khai tên của tôi"
                            checked={anonymous}
                            onCheckedChange={(checked) => setAnonymous(checked === true)}
                          />
                        </div>

                        <p className="m-0 flex items-start gap-2 rounded-btn bg-primary-soft px-3 py-2.5 text-xs leading-relaxed text-primary-hover">
                          <ShieldCheck size={16} aria-hidden className="mt-0.5 shrink-0" />
                          <span>
                            Không chia sẻ tên, hình ảnh, hồ sơ y tế hoặc thông tin nhận dạng trẻ.
                            Đánh giá sẽ được kiểm duyệt trước khi công bố.
                          </span>
                        </p>

                        {reviewTextError && (
                          <Alert tone="danger" title="Chưa thể gửi đánh giá">
                            Vui lòng bổ sung phần trải nghiệm theo hướng dẫn bên dưới.
                          </Alert>
                        )}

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
            </TabsContent>
          </Tabs>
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
                  <span className="min-w-0 flex-1 break-words text-ink">{fullAddress}</span>
                  <CopyButton
                    value={fullAddress}
                    iconOnly
                    label="Sao chép địa chỉ"
                    className="shrink-0"
                    onCopied={() =>
                      toast({
                        type: 'success',
                        title: 'Đã sao chép',
                        description: 'Địa chỉ đã được sao chép.',
                      })
                    }
                  />
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={18} aria-hidden className="shrink-0 text-primary" />
                  <a href={phoneHref} className="inline-flex min-h-11 min-w-0 flex-1 items-center break-all">
                    {location.phone}
                  </a>
                  <CopyButton
                    value={location.phone}
                    iconOnly
                    label="Sao chép số điện thoại"
                    className="shrink-0"
                    onCopied={() =>
                      toast({
                        type: 'success',
                        title: 'Đã sao chép',
                        description: 'Số điện thoại đã được sao chép.',
                      })
                    }
                  />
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
              <Accordion
                defaultOpen={0}
                items={[
                  {
                    title: 'Nguồn & tiêu chí xác minh',
                    content: (
                      <div className="space-y-2">
                        <p className="m-0 text-ink-soft">
                          {VERIFICATION[verification].description}
                        </p>
                        <dl className="m-0 space-y-1 text-ink-soft">
                          <div>
                            <dt className="inline font-medium text-ink">Nguồn: </dt>
                            <dd className="m-0 inline break-words">{location.source}</dd>
                          </div>
                          {location.verifiedAt && (
                            <div>
                              <dt className="inline font-medium text-ink">
                                Kiểm tra gần nhất:{' '}
                              </dt>
                              <dd className="m-0 inline">{formatDate(location.verifiedAt)}</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    ),
                  },
                  {
                    title: 'Cách đọc trạng thái xác minh',
                    content: (
                      <ul className="m-0 list-none space-y-2 p-0">
                        {Object.values(VERIFICATION).map((item) => (
                          <li key={item.label}>
                            <span className="font-medium text-ink">{item.label}: </span>
                            {item.description}
                          </li>
                        ))}
                      </ul>
                    ),
                  },
                ]}
              />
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
              <Dialog open={reportOpen} onOpenChange={handleReportOpenChange}>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline" className="w-full">
                    Báo cáo thông tin sai
                  </Button>
                </DialogTrigger>
                <DialogContent
                  title="Báo cáo thông tin sai"
                  description="Không cần đăng nhập. Thông tin bạn gửi giúp quản trị viên kiểm tra và cập nhật cơ sở."
                >
                  <form onSubmit={handleReportSubmit} noValidate className="space-y-4">
                    <div>
                      <span
                        id="report-reason-label"
                        className="mb-1.5 block text-sm font-medium text-ink"
                      >
                        Lý do
                      </span>
                      <RadioCards
                        options={REPORT_REASON_OPTIONS}
                        value={reportReason}
                        onValueChange={setReportReason}
                        layout="list"
                        aria-labelledby="report-reason-label"
                      />
                    </div>

                    <FormField
                      label="Chi tiết thêm"
                      hint="Không nhập tên, hình ảnh hoặc hồ sơ y tế của trẻ."
                      error={reportDetailsError || undefined}
                      maxLength={MAX_REPORT_DETAILS_LENGTH}
                      count={reportDetails.length}
                    >
                      <ArcTextarea
                        id="report-details"
                        ref={reportDetailsRef}
                        label=""
                        value={reportDetails}
                        onChange={(event) => {
                          setReportDetails(event.target.value)
                          if (reportDetailsError) setReportDetailsError('')
                        }}
                        placeholder="Mô tả ngắn thông tin bạn cho là chưa đúng"
                      />
                    </FormField>

                    {reportDetailsError && (
                      <Alert tone="danger" title="Chưa thể gửi báo cáo">
                        Vui lòng rút gọn phần chi tiết trước khi gửi.
                      </Alert>
                    )}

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
                        onClick={() => handleReportOpenChange(false)}
                        disabled={reportPending}
                      >
                        Đóng
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </Card>
          </section>
        </aside>
      </div>
    </main>
  )
}
