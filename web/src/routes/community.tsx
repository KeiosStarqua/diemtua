import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { CheckCircle2, MapPinned, Send, ShieldCheck } from 'lucide-react'
import LocationPickerMap from '../components/LocationPickerMap'
import { CategoryIcon, Stars } from '../components/ui'
import { LOCATIONS } from '../data/locations'
import {
  CATEGORIES,
  CATEGORY_ORDER,
  VERIFICATION,
  type Category,
} from '../lib/categories'
import type { LatLng } from '../lib/geo'
import { formatDate } from '../lib/geo'
import { useApp } from '../lib/store'
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Toggle } from '../components/ui/toggle'

export const Route = createFileRoute('/community')({
  component: Community,
})

const FLOW_STEPS = [
  'Nhập tên và loại hình cơ sở.',
  'Chọn vị trí trên bản đồ và nhập địa chỉ.',
  'Cung cấp thông tin liên hệ, dịch vụ và nguồn thông tin.',
  'Gửi đề xuất để kiểm duyệt.',
  'Quản trị viên kiểm tra thông tin.',
  'Địa điểm được công bố trên bản đồ.',
]

const STEP_TITLES = [
  '1. Tên và loại hình',
  '2. Vị trí và địa chỉ',
  '3. Liên hệ, dịch vụ và nguồn',
  '4. Xem lại và gửi',
]

type Draft = {
  name: string
  categories: Category[]
  address: string
  point: LatLng | null
  phone: string
  services: string
  source: string
}

export default function Community() {
  const { user, addContribution } = useApp()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [draft, setDraft] = useState<Draft>({
    name: '',
    categories: [],
    address: '',
    point: null,
    phone: '',
    services: '',
    source: '',
  })

  const recentReviews = LOCATIONS.flatMap((location) =>
    location.reviews.map((review) => ({
      ...review,
      locationName: location.name,
    })),
  )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  function toggleCategory(category: Category) {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category],
    }))
  }

  function nextStep() {
    setError('')
    if (step === 1) {
      if (!draft.name.trim()) {
        setError('Vui lòng nhập tên cơ sở.')
        return
      }
      if (draft.categories.length === 0) {
        setError('Vui lòng chọn ít nhất một loại hình.')
        return
      }
    }
    if (step === 2) {
      if (!draft.address.trim()) {
        setError('Vui lòng nhập địa chỉ.')
        return
      }
      if (!draft.point) {
        setError('Vui lòng chọn vị trí trên bản đồ.')
        return
      }
    }
    if (step === 3) {
      if (!draft.phone.trim()) {
        setError('Vui lòng nhập số điện thoại liên hệ.')
        return
      }
      if (!draft.source.trim()) {
        setError('Vui lòng cho biết nguồn thông tin (website, điện thoại, trực tiếp…).')
        return
      }
    }
    setStep((prev) => Math.min(4, prev + 1))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) {
      setError('Bạn cần đăng nhập để gửi đề xuất.')
      return
    }
    try {
      await addContribution({
        name: draft.name.trim(),
        categories: draft.categories,
        address: draft.address.trim(),
        lat: draft.point?.lat ?? null,
        lng: draft.point?.lng ?? null,
        phone: draft.phone.trim(),
        services: draft.services.trim(),
        source: draft.source.trim(),
      })
      setSubmitted(true)
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Không gửi được đề xuất.',
      )
    }
  }

  function resetForm() {
    setDraft({
      name: '',
      categories: [],
      address: '',
      point: null,
      phone: '',
      services: '',
      source: '',
    })
    setStep(1)
    setError('')
    setSubmitted(false)
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <header className="mb-6 max-w-3xl">
        <p className="m-0 mb-2 text-xs font-semibold tracking-wide text-primary uppercase">
          Cộng đồng
        </p>
        <h1 className="mt-0 mb-3 text-[32px] leading-tight font-semibold text-ink">
          Cùng nhau xây dựng bản đồ đáng tin cậy
        </h1>
        <p className="m-0 text-base text-ink-soft">
          Đề xuất cơ sở mới hoặc chia sẻ thông tin bạn biết. Mọi đề xuất đều được quản trị
          viên kiểm tra trước khi công bố.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card
          role="region"
          aria-labelledby="contribute-heading"
          className="p-5 sm:p-6"
        >
          <h2 id="contribute-heading" className="mt-0 mb-1 text-xl font-semibold text-ink">
            Đề xuất địa điểm mới
          </h2>
          <p className="mt-0 mb-4 text-sm text-ink-soft">
            Không gửi thông tin nhận dạng trẻ hoặc hồ sơ y tế. Chỉ cung cấp thông tin về cơ sở.
          </p>

          {submitted ? (
            <Alert
              role="status"
              className="border-success/30 bg-success/10 p-4 text-success"
            >
              <CheckCircle2 size={20} aria-hidden />
              <AlertTitle className="font-semibold text-success">Đã gửi đề xuất</AlertTitle>
              <AlertDescription className="text-ink">
                <p className="m-0 text-sm text-ink">
                  Đề xuất cho <strong>{draft.name}</strong> đang chờ quản trị viên kiểm tra. Bạn
                  có thể theo dõi trạng thái trong mục “Đóng góp của tôi” ở trang tài khoản.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 text-sm"
                  onClick={resetForm}
                >
                  Gửi đề xuất khác
                </Button>
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Các bước đề xuất">
                {STEP_TITLES.map((title, index) => (
                  <li key={title}>
                    <Badge
                      variant="outline"
                      className={
                        step === index + 1
                          ? 'border-primary bg-primary-soft px-3 py-1.5 font-medium text-primary-hover'
                          : 'px-3 py-1.5 font-medium text-ink-soft'
                      }
                      aria-current={step === index + 1 ? 'step' : undefined}
                    >
                      {title}
                    </Badge>
                  </li>
                ))}
              </ol>

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="contribute-name" className="mb-1.5">
                      Tên cơ sở
                    </Label>
                    <Input
                      id="contribute-name"
                      value={draft.name}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, name: event.target.value }))
                      }
                      placeholder="Ví dụ: Trung tâm hỗ trợ phát triển trẻ…"
                    />
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-medium text-ink">
                      Loại hình (có thể chọn nhiều)
                    </p>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Loại hình cơ sở">
                      {CATEGORY_ORDER.map((category) => (
                        <Toggle
                          key={category}
                          variant="outline"
                          pressed={draft.categories.includes(category)}
                          onPressedChange={() => toggleCategory(category)}
                        >
                          <CategoryIcon category={category} size={14} />
                          {CATEGORIES[category].label}
                        </Toggle>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="contribute-address" className="mb-1.5">
                      Địa chỉ
                    </Label>
                    <Input
                      id="contribute-address"
                      value={draft.address}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, address: event.target.value }))
                      }
                      placeholder="Số nhà, đường, phường/quận"
                    />
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-medium text-ink">Vị trí trên bản đồ</p>
                    <LocationPickerMap
                      value={draft.point}
                      onChange={(point) => setDraft((prev) => ({ ...prev, point }))}
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="contribute-phone" className="mb-1.5">
                      Số điện thoại liên hệ
                    </Label>
                    <Input
                      id="contribute-phone"
                      value={draft.phone}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, phone: event.target.value }))
                      }
                      placeholder="Ví dụ: 028 3xxx xxxx"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contribute-services" className="mb-1.5">
                      Dịch vụ chính (không bắt buộc)
                    </Label>
                    <Input
                      id="contribute-services"
                      value={draft.services}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, services: event.target.value }))
                      }
                      placeholder="Ví dụ: Lượng giá, can thiệp hành vi, ngôn ngữ trị liệu"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contribute-source" className="mb-1.5">
                      Nguồn thông tin
                    </Label>
                    <Textarea
                      id="contribute-source"
                      value={draft.source}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, source: event.target.value }))
                      }
                      placeholder="Bạn biết thông tin này từ đâu? Website, điện thoại, đến trực tiếp…"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <dl className="m-0 space-y-2 rounded-card border border-line bg-background p-4 text-sm">
                    <div>
                      <dt className="font-medium text-ink-soft">Tên cơ sở</dt>
                      <dd className="m-0 text-ink">{draft.name}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink-soft">Loại hình</dt>
                      <dd className="m-0 text-ink">
                        {draft.categories.map((category) => CATEGORIES[category].label).join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink-soft">Địa chỉ</dt>
                      <dd className="m-0 text-ink">{draft.address}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink-soft">Vị trí</dt>
                      <dd className="m-0 text-ink">
                        {draft.point
                          ? `${draft.point.lat.toFixed(5)}, ${draft.point.lng.toFixed(5)}`
                          : 'Chưa chọn'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink-soft">Liên hệ</dt>
                      <dd className="m-0 text-ink">{draft.phone}</dd>
                    </div>
                    {draft.services && (
                      <div>
                        <dt className="font-medium text-ink-soft">Dịch vụ</dt>
                        <dd className="m-0 text-ink">{draft.services}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="font-medium text-ink-soft">Nguồn thông tin</dt>
                      <dd className="m-0 text-ink">{draft.source}</dd>
                    </div>
                  </dl>

                  <Alert
                    role="note"
                    className="border-transparent bg-primary-soft px-3 py-2.5 text-primary-hover"
                  >
                    <AlertDescription className="text-xs leading-relaxed text-primary-hover">
                      Cơ sở mới sẽ hiển thị với trạng thái “{VERIFICATION.unverified.label}” cho
                      đến khi quản trị viên kiểm tra. “{VERIFICATION.verified.label}” chỉ xác nhận
                      thông tin danh tính/hoạt động, không phải chứng nhận chất lượng điều trị.
                    </AlertDescription>
                  </Alert>

                  {!user ? (
                    <Card className="gap-3 rounded-btn border-line bg-surface p-4 text-sm">
                      <p className="m-0 text-ink">
                        Bạn cần đăng nhập để gửi đề xuất. Khách vẫn có thể xem bản đồ, đọc kiến
                        thức và báo cáo thông tin sai.
                      </p>
                      <Button asChild className="self-start text-sm">
                        <Link to="/account" className="no-underline">
                          Đăng nhập tài khoản phụ huynh
                        </Link>
                      </Button>
                    </Card>
                  ) : (
                    <p className="m-0 text-sm text-ink-soft">
                      Gửi với tư cách:{' '}
                      <strong className="font-medium text-ink">{user.name}</strong>
                    </p>
                  )}
                </div>
              )}

              {error && (
                <Alert
                  className="border-error/30 bg-error/10 px-3 py-2 text-error"
                >
                  <AlertDescription className="text-error">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-wrap gap-2">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setError('')
                      setStep((prev) => Math.max(1, prev - 1))
                    }}
                  >
                    Quay lại
                  </Button>
                )}
                {step < 4 ? (
                  <Button type="button" onClick={nextStep}>
                    Tiếp tục
                  </Button>
                ) : (
                  user && (
                    <Button type="submit">
                      <Send size={18} aria-hidden />
                      Gửi đề xuất để kiểm duyệt
                    </Button>
                  )
                )}
              </div>
            </form>
          )}
        </Card>

        <aside className="space-y-6">
          <Card role="region" aria-labelledby="flow-heading" className="p-5">
            <h2
              id="flow-heading"
              className="mt-0 mb-3 flex items-center gap-2 text-lg font-semibold text-ink"
            >
              <ShieldCheck size={20} aria-hidden className="text-primary" />
              Quy trình kiểm duyệt
            </h2>
            <ol className="m-0 space-y-2 pl-5 text-sm text-ink-soft">
              {FLOW_STEPS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <p className="mt-3 mb-0 text-xs leading-relaxed text-ink-soft">
              Chỉ quản trị viên mới được kiểm duyệt nội dung và xác minh địa điểm.
            </p>
          </Card>

          <Card role="region" aria-labelledby="recent-heading" className="p-5">
            <h2
              id="recent-heading"
              className="mt-0 mb-3 flex items-center gap-2 text-lg font-semibold text-ink"
            >
              <MapPinned size={20} aria-hidden className="text-primary" />
              Đánh giá gần đây
            </h2>
            <ul className="m-0 list-none space-y-4 p-0">
              {recentReviews.map((review) => {
                const location = LOCATIONS.find((loc) => loc.id === review.locationId)
                return (
                  <li key={review.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
                      <span>{review.author}</span>
                      <span>{formatDate(review.date)}</span>
                    </div>
                    <Stars value={review.overall} />
                    <p className="mt-1 mb-1 text-sm text-ink">{review.text}</p>
                    {location && (
                      <Link
                        to="/locations/$locationId"
                        params={{ locationId: location.id }}
                        className="text-xs font-medium"
                      >
                        {location.name}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        </aside>
      </div>
    </main>
  )
}
