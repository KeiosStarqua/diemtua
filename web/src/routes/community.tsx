import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  MapPinned,
  Send,
  ShieldCheck,
} from 'lucide-react'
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

const STEP_NAMES = [
  'Tên và loại hình',
  'Vị trí và địa chỉ',
  'Liên hệ, dịch vụ và nguồn',
  'Xem lại và gửi',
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

const EMPTY_DRAFT: Draft = {
  name: '',
  categories: [],
  address: '',
  point: null,
  phone: '',
  services: '',
  source: '',
}

export default function Community() {
  const { user, addContribution } = useApp()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [errorTick, setErrorTick] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const errorRef = useRef<HTMLDivElement>(null)
  const stepHeadingRef = useRef<HTMLLegendElement>(null)
  const shouldFocusStepRef = useRef(false)

  const recentReviews = LOCATIONS.flatMap((location) =>
    location.reviews.map((review) => ({
      ...review,
      locationName: location.name,
    })),
  )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  useEffect(() => {
    if (!error) return
    errorRef.current?.focus()
  }, [error, errorTick])

  useEffect(() => {
    if (!shouldFocusStepRef.current) return
    shouldFocusStepRef.current = false
    stepHeadingRef.current?.focus()
  }, [step])

  function showError(message: string, field = '') {
    setError(message)
    setErrorField(field)
    setErrorTick((count) => count + 1)
  }

  function clearError() {
    setError('')
    setErrorField('')
  }

  function updateDraft(updater: (prev: Draft) => Draft) {
    setDraft(updater)
    if (error) clearError()
  }

  function describedBy(field: string, hintId?: string) {
    const ids = [errorField === field ? 'contribute-error' : '', hintId ?? ''].filter(Boolean)
    return ids.length > 0 ? ids.join(' ') : undefined
  }

  function toggleCategory(category: Category) {
    updateDraft((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category],
    }))
  }

  function nextStep() {
    clearError()
    if (step === 1) {
      if (!draft.name.trim()) {
        showError('Vui lòng nhập tên cơ sở.', 'name')
        return
      }
      if (draft.categories.length === 0) {
        showError('Vui lòng chọn ít nhất một loại hình.', 'categories')
        return
      }
    }
    if (step === 2) {
      if (!draft.address.trim()) {
        showError('Vui lòng nhập địa chỉ.', 'address')
        return
      }
      if (!draft.point) {
        showError('Vui lòng chọn vị trí trên bản đồ.', 'point')
        return
      }
    }
    if (step === 3) {
      if (!draft.phone.trim()) {
        showError('Vui lòng nhập số điện thoại liên hệ.', 'phone')
        return
      }
      if (!draft.source.trim()) {
        showError('Vui lòng cho biết nguồn thông tin (website, điện thoại, trực tiếp…).', 'source')
        return
      }
    }
    shouldFocusStepRef.current = true
    setStep((prev) => Math.min(STEP_NAMES.length, prev + 1))
  }

  function goBack() {
    clearError()
    shouldFocusStepRef.current = true
    setStep((prev) => Math.max(1, prev - 1))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (step < STEP_NAMES.length) {
      nextStep()
      return
    }
    if (!user) {
      showError('Bạn cần đăng nhập để gửi đề xuất.', 'login')
      return
    }
    clearError()
    setSubmitting(true)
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
      showError(submitError instanceof Error ? submitError.message : 'Không gửi được đề xuất.')
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    setDraft({ ...EMPTY_DRAFT, categories: [] })
    setStep(1)
    clearError()
    setSubmitted(false)
    setSubmitting(false)
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <header className="mb-6 max-w-3xl">
        <h1 className="mt-0 mb-3 text-[32px] leading-tight font-semibold text-balance text-ink">
          Cùng nhau xây dựng bản đồ đáng tin cậy
        </h1>
        <p className="m-0 text-base text-pretty text-ink-soft">
          Đề xuất cơ sở mới hoặc chia sẻ thông tin bạn biết. Mọi đề xuất đều được quản trị
          viên kiểm tra trước khi công bố.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card
          role="region"
          aria-labelledby="contribute-heading"
          className="min-w-0 p-5 sm:p-6"
        >
          <h2
            id="contribute-heading"
            className="mt-0 mb-1 text-2xl leading-snug font-semibold text-ink"
          >
            Đề xuất địa điểm mới
          </h2>
          <p className="mt-0 mb-5 text-sm text-ink-soft">
            Không gửi thông tin nhận dạng trẻ hoặc hồ sơ y tế. Chỉ cung cấp thông tin về cơ sở.
          </p>

          {submitted ? (
            <div role="status" className="rounded-btn border border-success/30 bg-success/10 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-success" />
                <div className="min-w-0">
                  <p className="m-0 font-semibold text-success">Đã gửi đề xuất</p>
                  <p className="mt-1 mb-0 text-sm text-ink">
                    Đề xuất cho <strong className="break-words">{draft.name}</strong> đang chờ
                    quản trị viên kiểm tra. Bạn có thể theo dõi trạng thái trong mục “Đóng góp
                    của tôi” ở trang tài khoản.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 whitespace-normal text-sm"
                    onClick={resetForm}
                  >
                    Gửi đề xuất khác
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm">
                    <p className="m-0 font-medium text-ink">
                      Bước {step} trên {STEP_NAMES.length}
                    </p>
                    <p className="m-0 text-ink-soft">{STEP_NAMES[step - 1]}</p>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Tiến trình đề xuất"
                    aria-valuemin={1}
                    aria-valuemax={STEP_NAMES.length}
                    aria-valuenow={step}
                    aria-valuetext={`Bước ${step} trên ${STEP_NAMES.length}: ${STEP_NAMES[step - 1]}`}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-primary-soft"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                      style={{ width: `${(step / STEP_NAMES.length) * 100}%` }}
                    />
                  </div>
                </div>
                <ol
                  className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-2 p-0 text-xs sm:grid-cols-4"
                  aria-label="Các bước đề xuất"
                >
                  {STEP_NAMES.map((name, index) => {
                    const number = index + 1
                    const current = number === step
                    const complete = number < step
                    return (
                      <li
                        key={name}
                        aria-current={current ? 'step' : undefined}
                        className="flex min-w-0 items-start gap-1.5"
                      >
                        <span
                          aria-hidden
                          className={
                            complete
                              ? 'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary-hover'
                              : current
                                ? 'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground'
                                : 'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line font-medium text-ink-soft'
                          }
                        >
                          {complete ? <Check size={12} /> : number}
                        </span>
                        <span
                          className={
                            current
                              ? 'min-w-0 font-semibold text-ink'
                              : 'min-w-0 text-ink-soft'
                          }
                        >
                          {name}
                          {complete && <span className="sr-only"> (đã hoàn tất)</span>}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>

              {error && (
                <div
                  id="contribute-error"
                  ref={errorRef}
                  role="alert"
                  tabIndex={-1}
                  className="flex items-start gap-2 rounded-btn border border-error/30 bg-error/10 px-3 py-2.5 text-sm text-error"
                >
                  <AlertCircle size={18} aria-hidden className="mt-0.5 shrink-0" />
                  <span className="min-w-0 break-words">{error}</span>
                </div>
              )}

              {step === 1 && (
                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mb-3 p-0 text-base font-semibold text-ink outline-none"
                  >
                    Bước 1: {STEP_NAMES[0]}
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contribute-name" className="mb-1.5">
                        Tên cơ sở{' '}
                        <span className="font-normal text-ink-soft">(bắt buộc)</span>
                      </Label>
                      <Input
                        id="contribute-name"
                        value={draft.name}
                        onChange={(event) =>
                          updateDraft((prev) => ({ ...prev, name: event.target.value }))
                        }
                        placeholder="Ví dụ: Trung tâm hỗ trợ phát triển trẻ…"
                        required
                        aria-required
                        aria-invalid={errorField === 'name' || undefined}
                        aria-describedby={describedBy('name', 'contribute-name-hint')}
                      />
                      <p id="contribute-name-hint" className="mt-1.5 mb-0 text-xs text-ink-soft">
                        Tên đầy đủ của cơ sở như trên biển hiệu hoặc website.
                      </p>
                    </div>
                    <fieldset
                      className="m-0 min-w-0 border-0 p-0"
                      aria-describedby={describedBy('categories')}
                    >
                      <legend className="mb-2 p-0 text-sm font-medium text-ink">
                        Loại hình cơ sở{' '}
                        <span className="font-normal text-ink-soft">
                          (bắt buộc, có thể chọn nhiều)
                        </span>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {CATEGORY_ORDER.map((category) => (
                          <Toggle
                            key={category}
                            size="lg"
                            variant="outline"
                            className="whitespace-normal text-left"
                            pressed={draft.categories.includes(category)}
                            onPressedChange={() => toggleCategory(category)}
                          >
                            <CategoryIcon category={category} size={16} />
                            {CATEGORIES[category].label}
                          </Toggle>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mb-3 p-0 text-base font-semibold text-ink outline-none"
                  >
                    Bước 2: {STEP_NAMES[1]}
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contribute-address" className="mb-1.5">
                        Địa chỉ <span className="font-normal text-ink-soft">(bắt buộc)</span>
                      </Label>
                      <Input
                        id="contribute-address"
                        value={draft.address}
                        onChange={(event) =>
                          updateDraft((prev) => ({ ...prev, address: event.target.value }))
                        }
                        placeholder="Số nhà, đường, phường/quận"
                        required
                        aria-required
                        aria-invalid={errorField === 'address' || undefined}
                        aria-describedby={describedBy('address', 'contribute-address-hint')}
                      />
                      <p
                        id="contribute-address-hint"
                        className="mt-1.5 mb-0 text-xs text-ink-soft"
                      >
                        Địa chỉ cơ sở tại Việt Nam; không nhập thông tin cá nhân của trẻ.
                      </p>
                    </div>
                    <div>
                      <p
                        id="contribute-location-label"
                        className="mb-2 text-sm font-medium text-ink"
                      >
                        Vị trí trên bản đồ{' '}
                        <span className="font-normal text-ink-soft">(bắt buộc)</span>
                      </p>
                      <div
                        role="group"
                        aria-labelledby="contribute-location-label"
                        aria-describedby={describedBy('point')}
                      >
                        <LocationPickerMap
                          value={draft.point}
                          onChange={(point) => updateDraft((prev) => ({ ...prev, point }))}
                        />
                      </div>
                    </div>
                  </div>
                </fieldset>
              )}

              {step === 3 && (
                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mb-3 p-0 text-base font-semibold text-ink outline-none"
                  >
                    Bước 3: {STEP_NAMES[2]}
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contribute-phone" className="mb-1.5">
                        Số điện thoại liên hệ{' '}
                        <span className="font-normal text-ink-soft">(bắt buộc)</span>
                      </Label>
                      <Input
                        id="contribute-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={draft.phone}
                        onChange={(event) =>
                          updateDraft((prev) => ({ ...prev, phone: event.target.value }))
                        }
                        placeholder="Ví dụ: 028 3822 1111"
                        required
                        aria-required
                        aria-invalid={errorField === 'phone' || undefined}
                        aria-describedby={describedBy('phone', 'contribute-phone-hint')}
                      />
                      <p
                        id="contribute-phone-hint"
                        className="mt-1.5 mb-0 text-xs text-ink-soft"
                      >
                        Số điện thoại của cơ sở để phụ huynh liên hệ.
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="contribute-services" className="mb-1.5">
                        Dịch vụ chính{' '}
                        <span className="font-normal text-ink-soft">(không bắt buộc)</span>
                      </Label>
                      <Input
                        id="contribute-services"
                        value={draft.services}
                        onChange={(event) =>
                          updateDraft((prev) => ({ ...prev, services: event.target.value }))
                        }
                        placeholder="Ví dụ: Lượng giá, can thiệp hành vi, ngôn ngữ trị liệu"
                        aria-describedby="contribute-services-hint"
                      />
                      <p
                        id="contribute-services-hint"
                        className="mt-1.5 mb-0 text-xs text-ink-soft"
                      >
                        Liệt kê ngắn gọn các dịch vụ chính nếu bạn biết.
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="contribute-source" className="mb-1.5">
                        Nguồn thông tin{' '}
                        <span className="font-normal text-ink-soft">(bắt buộc)</span>
                      </Label>
                      <Textarea
                        id="contribute-source"
                        value={draft.source}
                        onChange={(event) =>
                          updateDraft((prev) => ({ ...prev, source: event.target.value }))
                        }
                        placeholder="Bạn biết thông tin này từ đâu? Website, điện thoại, đến trực tiếp…"
                        required
                        aria-required
                        aria-invalid={errorField === 'source' || undefined}
                        aria-describedby={describedBy('source', 'contribute-source-hint')}
                      />
                      <p
                        id="contribute-source-hint"
                        className="mt-1.5 mb-0 text-xs text-ink-soft"
                      >
                        Nguồn giúp quản trị viên kiểm tra thông tin.
                      </p>
                    </div>
                  </div>
                </fieldset>
              )}

              {step === 4 && (
                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mb-3 p-0 text-base font-semibold text-ink outline-none"
                  >
                    Bước 4: {STEP_NAMES[3]}
                  </legend>
                  <div className="space-y-4">
                    <dl className="m-0 divide-y divide-line border-y border-line text-sm">
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Tên cơ sở</dt>
                        <dd className="m-0 break-words text-ink">{draft.name}</dd>
                      </div>
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Loại hình</dt>
                        <dd className="m-0 break-words text-ink">
                          {draft.categories
                            .map((category) => CATEGORIES[category].label)
                            .join(', ')}
                        </dd>
                      </div>
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Địa chỉ</dt>
                        <dd className="m-0 break-words text-ink">{draft.address}</dd>
                      </div>
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Vị trí</dt>
                        <dd className="m-0 break-words text-ink">
                          {draft.point
                            ? `Vĩ độ ${draft.point.lat.toFixed(5)}, kinh độ ${draft.point.lng.toFixed(5)}`
                            : 'Chưa chọn'}
                        </dd>
                      </div>
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Liên hệ</dt>
                        <dd className="m-0 break-words text-ink">{draft.phone}</dd>
                      </div>
                      {draft.services && (
                        <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                          <dt className="font-medium text-ink-soft">Dịch vụ</dt>
                          <dd className="m-0 break-words text-ink">{draft.services}</dd>
                        </div>
                      )}
                      <div className="grid gap-0.5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                        <dt className="font-medium text-ink-soft">Nguồn thông tin</dt>
                        <dd className="m-0 break-words text-ink">{draft.source}</dd>
                      </div>
                    </dl>

                    <div
                      role="note"
                      className="rounded-btn bg-primary-soft px-3 py-2.5 text-xs leading-relaxed text-primary-hover"
                    >
                      Cơ sở mới sẽ hiển thị với trạng thái “{VERIFICATION.unverified.label}” cho
                      đến khi quản trị viên kiểm tra. “{VERIFICATION.verified.label}” chỉ xác
                      nhận thông tin danh tính/hoạt động, không phải chứng nhận chất lượng điều
                      trị.
                    </div>

                    {!user ? (
                      <div className="rounded-btn border border-line bg-background p-4">
                        <p className="m-0 text-sm text-ink">
                          Bạn cần đăng nhập để gửi đề xuất. Khách vẫn có thể xem bản đồ, đọc
                          kiến thức và báo cáo thông tin sai.
                        </p>
                        <Button asChild className="mt-3 whitespace-normal text-center text-sm">
                          <Link to="/account" className="no-underline">
                            Đăng nhập tài khoản phụ huynh
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <p className="m-0 text-sm text-ink-soft">
                        Gửi với tư cách:{' '}
                        <strong className="font-medium text-ink">{user.name}</strong>
                      </p>
                    )}
                  </div>
                </fieldset>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                {step > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={submitting}
                    className="w-full whitespace-normal sm:w-auto"
                  >
                    <ArrowLeft size={18} aria-hidden />
                    Quay lại
                  </Button>
                ) : (
                  <span className="hidden sm:block" aria-hidden />
                )}
                {step < STEP_NAMES.length ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="w-full whitespace-normal sm:w-auto"
                  >
                    Tiếp tục
                    <ArrowRight size={18} aria-hidden />
                  </Button>
                ) : (
                  user && (
                    <Button
                      type="submit"
                      disabled={submitting}
                      aria-busy={submitting || undefined}
                      className="w-full whitespace-normal sm:w-auto"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            size={18}
                            aria-hidden
                            className="motion-safe:animate-spin"
                          />
                          Đang gửi…
                        </>
                      ) : (
                        <>
                          <Send size={18} aria-hidden />
                          Gửi đề xuất để kiểm duyệt
                        </>
                      )}
                    </Button>
                  )
                )}
              </div>
            </form>
          )}
        </Card>

        <aside className="min-w-0 space-y-6">
          <Card role="region" aria-labelledby="flow-heading" className="p-5">
            <h2
              id="flow-heading"
              className="mt-0 mb-3 flex items-start gap-2 text-xl leading-snug font-semibold text-ink"
            >
              <ShieldCheck size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />
              Quy trình kiểm duyệt
            </h2>
            <ol className="m-0 list-decimal space-y-2 pl-5 text-sm text-ink-soft">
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
              className="mt-0 mb-3 flex items-start gap-2 text-xl leading-snug font-semibold text-ink"
            >
              <MapPinned size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />
              Đánh giá gần đây
            </h2>
            <ul className="m-0 list-none space-y-4 p-0">
              {recentReviews.map((review) => {
                const location = LOCATIONS.find((loc) => loc.id === review.locationId)
                return (
                  <li key={review.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-ink-soft">
                      <span>{review.author}</span>
                      <span>{formatDate(review.date)}</span>
                    </div>
                    <Stars value={review.overall} />
                    <p className="mt-1 mb-1 text-sm break-words text-ink">{review.text}</p>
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
