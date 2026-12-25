import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  Crosshair,
  List,
  LoaderCircle,
  SearchX,
  SlidersHorizontal,
  TriangleAlert,
  X,
} from 'lucide-react'
import LocationCard from '../components/LocationCard'
import SupportMap from '../components/SupportMap'
import {
  CATEGORIES,
  CATEGORY_ORDER,
  type Category,
} from '@diemtua/core/lib/categories'
import {
  DEFAULT_CENTER,
  formatDistance,
  haversineKm,
  inBounds,
  type Bounds,
  type LatLng,
} from '@diemtua/core/lib/geo'
import { useApp } from '../lib/store'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Checkbox } from '../components/ui/checkbox'
import { Label } from '../components/ui/label'
import { SearchField } from '../components/arc/search-field/search-field'
import { ChipGroup } from '../components/arc/chip-group/chip-group'
import MorphSelect from '../components/arc/morph-select/morph-select'
import FilterToolbar, {
  type FilterChip,
} from '../components/arc/filter-toolbar/filter-toolbar'
import SegmentedControl from '../components/arc/segmented-control/segmented-control'
import BottomSheet from '../components/arc/bottom-sheet/bottom-sheet'
import FloatingButtonGroup from '../components/arc/floating-button-group/floating-button-group'
import { Tooltip } from '../components/arc/tooltip/tooltip'
import { AnimatedCounter } from '../components/arc/animated-counter/animated-counter'
import { EmptyState } from '../components/arc/empty-state/empty-state'
import { useToastStack } from '../components/arc/toast-stack/toast-stack'

export const Route = createFileRoute('/')({
  component: Home,
})

type DistanceFilter = 'all' | '3' | '5' | '10'
type AgeFilter = 'all' | '0-6' | '6-12' | '12-18'

const AGE_RANGES: Record<Exclude<AgeFilter, 'all'>, [number, number]> = {
  '0-6': [0, 6],
  '6-12': [6, 12],
  '12-18': [12, 18],
}

const DISTANCE_OPTIONS: { value: DistanceFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: '3', label: 'Trong 3 km' },
  { value: '5', label: 'Trong 5 km' },
  { value: '10', label: 'Trong 10 km' },
]

const AGE_OPTIONS: { value: AgeFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả độ tuổi' },
  { value: '0-6', label: '0 – 6 tuổi' },
  { value: '6-12', label: '6 – 12 tuổi' },
  { value: '12-18', label: '12 – 18 tuổi' },
]

const CATEGORY_OPTIONS = CATEGORY_ORDER.map((category) => ({
  value: category,
  label: `${CATEGORIES[category].glyph} ${CATEGORIES[category].short}`,
}))

const MOBILE_VIEW_OPTIONS = [
  { value: 'map', label: 'Bản đồ' },
  { value: 'list', label: 'Danh sách' },
]

function Home() {
  const { locations } = useApp()
  const toastStack = useToastStack()
  const [query, setQuery] = useState('')
  const [activeCategories, setActiveCategories] = useState<Category[]>([])
  const [maxDistance, setMaxDistance] = useState<DistanceFilter>('all')
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all')
  const [bounds, setBounds] = useState<Bounds | null>(null)
  const [syncBounds, setSyncBounds] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [userPos, setUserPos] = useState<LatLng | null>(null)
  const [locating, setLocating] = useState(false)
  const [geoMessage, setGeoMessage] = useState('')
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(false)
  const viewSwitchRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const origin = userPos ?? DEFAULT_CENTER

  const distanceFor = (loc: { lat: number; lng: number }) =>
    haversineKm(origin, { lat: loc.lat, lng: loc.lng })

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return locations.filter((loc) => {
      if (keyword) {
        const haystack = [
          loc.name,
          loc.address,
          loc.district,
          ...loc.services,
          ...loc.supportNeeds,
          ...loc.categories.map((category) => CATEGORIES[category].label),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(keyword)) return false
      }
      if (
        activeCategories.length > 0 &&
        !activeCategories.some((category) => loc.categories.includes(category))
      ) {
        return false
      }
      if (ageFilter !== 'all') {
        const [min, max] = AGE_RANGES[ageFilter]
        if (loc.ageMax < min || loc.ageMin > max) return false
      }
      if (maxDistance !== 'all') {
        if (distanceFor(loc) > Number(maxDistance)) return false
      }
      if (syncBounds && bounds && !inBounds(loc, bounds)) {
        return false
      }
      return true
    }).sort((a, b) => distanceFor(a) - distanceFor(b))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeCategories, ageFilter, maxDistance, bounds, syncBounds, userPos, locations])

  function handleNearMe() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const message =
        'Trình duyệt này không hỗ trợ định vị. Bạn có thể tìm theo quận ở ô tìm kiếm.'
      setGeoMessage(message)
      toastStack.toast({
        type: 'warning',
        title: 'Chưa hỗ trợ định vị',
        description: message,
      })
      return
    }
    setLocating(true)
    setGeoMessage('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPos({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocating(false)
        toastStack.toast({
          type: 'success',
          title: 'Đã xác định vị trí của bạn',
          description: 'Danh sách được sắp xếp theo khoảng cách gần nhất.',
        })
      },
      () => {
        setLocating(false)
        const message =
          'Không lấy được vị trí hiện tại. Bạn vẫn có thể tìm theo tên cơ sở, dịch vụ hoặc khu vực.'
        setGeoMessage(message)
        toastStack.toast({
          type: 'error',
          title: 'Không lấy được vị trí hiện tại',
          description:
            'Bạn vẫn có thể tìm theo tên cơ sở, dịch vụ hoặc khu vực.',
        })
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  function openMapView() {
    setMobileView('map')
    requestAnimationFrame(() => {
      document.getElementById('search-mobile')?.focus()
    })
  }

  function openListView() {
    setMobileView('list')
    requestAnimationFrame(() => {
      viewSwitchRef.current
        ?.querySelector<HTMLButtonElement>('button')
        ?.focus()
    })
  }

  function handleSelect(id: string) {
    setSelectedId(id)
    if (mobileView === 'list') {
      openMapView()
    } else {
      setMobileView('map')
    }
  }

  function resetFilters() {
    setQuery('')
    setActiveCategories([])
    setMaxDistance('all')
    setAgeFilter('all')
    setSyncBounds(true)
    setSelectedId(null)
  }

  const secondaryFilterCount =
    (maxDistance !== 'all' ? 1 : 0) +
    (ageFilter !== 'all' ? 1 : 0) +
    (syncBounds ? 0 : 1)

  const activeFilterCount =
    activeCategories.length +
    (maxDistance !== 'all' ? 1 : 0) +
    (ageFilter !== 'all' ? 1 : 0)

  const hasActiveFilters =
    activeFilterCount > 0 || query.trim() !== '' || !syncBounds

  const activeFilters: FilterChip[] = [
    ...activeCategories.map((category) => ({
      id: `category:${category}`,
      label: 'Loại hình',
      value: CATEGORIES[category].short,
    })),
    ...(ageFilter !== 'all'
      ? [
          {
            id: 'age',
            label: 'Độ tuổi',
            value:
              AGE_OPTIONS.find((option) => option.value === ageFilter)?.label ??
              '',
          },
        ]
      : []),
    ...(maxDistance !== 'all'
      ? [
          {
            id: 'distance',
            label: 'Khoảng cách',
            value:
              DISTANCE_OPTIONS.find((option) => option.value === maxDistance)
                ?.label ?? '',
          },
        ]
      : []),
  ]

  useEffect(() => {
    if (!selectedId) return
    const container = listRef.current
    if (!container || container.offsetParent === null) return
    const node = document.getElementById(`location-card-${selectedId}`)
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollIntoView({
      block: 'nearest',
      behavior: reduce ? 'auto' : 'smooth',
    })
  }, [selectedId])

  function removeFilter(id: string) {
    if (id.startsWith('category:')) {
      const category = id.slice('category:'.length) as Category
      setActiveCategories((prev) => prev.filter((item) => item !== category))
    } else if (id === 'age') {
      setAgeFilter('all')
    } else if (id === 'distance') {
      setMaxDistance('all')
    }
  }

  const sheetLocation =
    filtered.find((loc) => loc.id === selectedId) ?? filtered[0] ?? null

  const nearMeItem = {
    id: 'near-me',
    label: locating ? 'Đang xác định vị trí…' : 'Tìm cơ sở gần tôi',
    icon: locating ? (
      <LoaderCircle
        size={16}
        className="animate-spin motion-reduce:animate-none"
        aria-hidden
      />
    ) : (
      <Crosshair size={16} aria-hidden />
    ),
    iconOnly: true,
    onSelect: handleNearMe,
    disabled: locating,
  }

  const mapControlItems = [
    nearMeItem,
    ...(hasActiveFilters
      ? [
          {
            id: 'reset-filters',
            label: 'Xóa bộ lọc',
            icon: <X size={16} aria-hidden />,
            iconOnly: true,
            onSelect: resetFilters,
          },
        ]
      : []),
  ]

  const searchInput = (id: string) => (
    <SearchField
      id={id}
      label="Tìm theo tên cơ sở, dịch vụ hoặc khu vực"
      value={query}
      onValueChange={setQuery}
      placeholder="Tên cơ sở, dịch vụ, khu vực…"
      autoComplete="off"
      enterKeyHint="search"
    />
  )

  const geoAlert = (className: string) => (
    <Alert
      role="status"
      className={`border-warning/30 bg-surface/95 px-3 py-2 text-warning shadow-sm ${className}`}
    >
      <TriangleAlert size={16} aria-hidden />
      <AlertDescription className="text-warning">{geoMessage}</AlertDescription>
    </Alert>
  )

  const categoryFilter = () => (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">Loại hình hỗ trợ</p>
      <ChipGroup
        label="Loại hình hỗ trợ"
        multiple
        options={CATEGORY_OPTIONS}
        value={activeCategories}
        onValueChange={(value) => setActiveCategories(value as Category[])}
      />
    </div>
  )

  const secondaryFilterControls = (prefix: string) => (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <MorphSelect
          label="Khoảng cách"
          items={DISTANCE_OPTIONS}
          value={maxDistance}
          onValueChange={(value) => setMaxDistance(value as DistanceFilter)}
          searchable={false}
          align="start"
        />
        <MorphSelect
          label="Độ tuổi hỗ trợ"
          items={AGE_OPTIONS}
          value={ageFilter}
          onValueChange={(value) => setAgeFilter(value as AgeFilter)}
          searchable={false}
          align="end"
        />
      </div>

      <div className="flex items-start gap-2">
        <Checkbox
          id={`${prefix}-sync-bounds`}
          checked={syncBounds}
          onCheckedChange={(checked) => setSyncBounds(checked === true)}
          className="mt-0.5 size-5"
        />
        <Label
          htmlFor={`${prefix}-sync-bounds`}
          className="cursor-pointer items-start py-0.5 leading-snug font-normal text-ink"
        >
          Chỉ hiện cơ sở trong vùng bản đồ đang xem
        </Label>
      </div>
    </div>
  )

  const legend = (
    <Card className="hidden max-w-[min(34rem,calc(100vw-5rem))] p-3 text-sm shadow-sm md:block">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="m-0 text-sm font-semibold text-ink">Chú giải</p>
        <ul className="m-0 flex list-none flex-wrap items-center gap-x-4 gap-y-1.5 p-0">
          {CATEGORY_ORDER.map((category) => (
            <li
              key={category}
              className="flex items-center gap-2 whitespace-nowrap text-ink"
            >
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: CATEGORIES[category].color }}
                aria-hidden
              >
                {CATEGORIES[category].glyph}
              </span>
              {CATEGORIES[category].label}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-1.5 mb-0 text-xs leading-snug text-ink-soft">
        Mỗi điểm có ký hiệu và nhãn chữ; màu chỉ hỗ trợ nhận diện.
      </p>
    </Card>
  )

  return (
    <main className="relative flex h-[calc(100dvh-var(--layout-nav-height)-3.5rem)] flex-col overflow-hidden md:h-[calc(100dvh-var(--layout-nav-height))] md:flex-row">
      <aside
        aria-label="Tìm kiếm và danh sách cơ sở"
        className={`subtle-scrollbar absolute inset-0 z-20 flex-col overflow-y-auto bg-background md:static md:z-auto md:flex md:w-[400px] md:shrink-0 md:overflow-hidden md:border-r md:border-line ${
          mobileView === 'list' ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="shrink-0 border-b border-line px-4 pt-4 pb-3">
          <div ref={viewSwitchRef} className="mb-3 md:hidden">
            <SegmentedControl
              options={MOBILE_VIEW_OPTIONS}
              value={mobileView}
              onValueChange={(value) => {
                if (value === 'map') openMapView()
                else openListView()
              }}
              label="Chọn chế độ xem bản đồ hoặc danh sách"
              fullWidth
            />
          </div>
          <h1 className="m-0 text-xl leading-snug font-semibold tracking-tight text-balance text-ink">
            Tìm sự hỗ trợ phù hợp cho con
          </h1>
          <p className="mt-1 mb-0 text-sm leading-relaxed text-ink-soft">
            Đơn vị y khoa, lượng giá và giáo dục đặc biệt gần bạn. Không cần đăng nhập để xem.
          </p>

          <div className="mt-3 [&_label]:sr-only">{searchInput('search-sidebar')}</div>

          <div className="mt-2 flex items-stretch gap-2">
            <Tooltip content="Dùng vị trí hiện tại để tính khoảng cách và sắp xếp gần nhất">
              <Button
                type="button"
                variant="outline"
                className="min-w-0 flex-1"
                onClick={handleNearMe}
                disabled={locating}
                aria-busy={locating}
              >
                {locating ? (
                  <LoaderCircle
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden
                  />
                ) : (
                  <Crosshair aria-hidden />
                )}
                <span className="truncate">
                  {locating ? 'Đang xác định vị trí…' : 'Tìm cơ sở gần tôi'}
                </span>
              </Button>
            </Tooltip>
            <Tooltip content="Lọc theo loại hình, khoảng cách và độ tuổi">
              <Button
                type="button"
                variant="outline"
                className="shrink-0 md:hidden"
                aria-expanded={filtersOpen}
                aria-haspopup="dialog"
                aria-controls={filtersOpen ? 'filter-panel' : undefined}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal aria-hidden />
                Bộ lọc
                {activeFilterCount + (syncBounds ? 0 : 1) > 0 && (
                  <span className="rounded-full bg-primary-soft px-1.5 text-xs font-semibold text-primary-hover">
                    {activeFilterCount + (syncBounds ? 0 : 1)}
                  </span>
                )}
              </Button>
            </Tooltip>
            <Tooltip content="Lọc theo khoảng cách, độ tuổi và vùng bản đồ">
              <Button
                type="button"
                variant="outline"
                className={`hidden shrink-0 md:inline-flex ${
                  desktopFiltersOpen || secondaryFilterCount > 0
                    ? 'border-primary/40 bg-primary-soft text-ink'
                    : ''
                }`}
                aria-expanded={desktopFiltersOpen}
                aria-controls={
                  desktopFiltersOpen ? 'desktop-filter-panel' : undefined
                }
                onClick={() => setDesktopFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal aria-hidden />
                Bộ lọc
                {secondaryFilterCount > 0 && (
                  <span className="rounded-full bg-surface px-1.5 text-xs font-semibold text-primary-hover">
                    {secondaryFilterCount}
                  </span>
                )}
                <ChevronDown
                  size={16}
                  aria-hidden
                  className={`transition-transform duration-150 motion-reduce:transition-none ${
                    desktopFiltersOpen ? 'rotate-180' : ''
                  }`}
                />
              </Button>
            </Tooltip>
          </div>

          <div className="mt-3 hidden md:block">
            {categoryFilter()}
          </div>

          {desktopFiltersOpen && (
            <div
              id="desktop-filter-panel"
              className="mt-3 rounded-card border border-line bg-surface p-3"
            >
              {secondaryFilterControls('desktop')}
            </div>
          )}

          {geoMessage && geoAlert('mt-3')}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-2">
          <p
            className="m-0 min-w-0 flex-1 text-sm font-medium text-ink"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="inline-flex items-baseline [&_span]:!font-sans [&_span]:!text-base [&_span]:!font-medium [&_span]:!leading-snug [&_span]:!tracking-normal [&_span]:!text-ink">
              <AnimatedCounter
                value={filtered.length}
                suffix={'\u00A0cơ sở phù hợp'}
                locale="vi-VN"
              />
            </span>
            {userPos ? ' · tính từ vị trí của bạn' : ' · dữ liệu minh họa'}
          </p>
        </div>

        <div
          ref={listRef}
          className="subtle-scrollbar min-h-0 space-y-3 p-4 pt-3 md:flex-1 md:overflow-y-auto md:overscroll-contain md:[scrollbar-gutter:stable]"
        >
          {activeFilters.length > 0 && (
            <FilterToolbar
              filters={activeFilters}
              onRemove={removeFilter}
              onClearAll={resetFilters}
              label="Bộ lọc đang bật"
            />
          )}
          {filtered.length === 0 ? (
            <EmptyState
              title="Chưa tìm thấy cơ sở phù hợp trong vùng này"
              description="Thử kéo bản đồ ra xa hơn, bỏ lọc vùng bản đồ hoặc xóa bớt điều kiện."
              icon={<SearchX size={20} aria-hidden />}
              action={
                <Button type="button" onClick={resetFilters}>
                  Xóa bộ lọc
                </Button>
              }
              label="Không có kết quả phù hợp"
              className="rounded-card border border-line bg-surface"
            />
          ) : (
            filtered.map((location) => (
              <div key={location.id} id={`location-card-${location.id}`}>
                <LocationCard
                  location={location}
                  distanceKm={distanceFor(location)}
                  selected={location.id === selectedId}
                  onSelect={handleSelect}
                />
              </div>
            ))
          )}
          <p className="m-0 px-1 pt-1 text-sm leading-relaxed text-ink-soft">
            Thông tin cơ sở trong bản demo là dữ liệu minh họa. “Đã xác minh”
            không phải chứng nhận chất lượng điều trị.
          </p>
        </div>
      </aside>

      <section
        aria-label="Bản đồ tương tác"
        className={`relative flex-1 overflow-hidden ${
          mobileView === 'list' ? 'hidden md:block' : ''
        }`}
      >
        <SupportMap
          locations={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onBoundsChange={setBounds}
          userPos={userPos}
        />

        <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex items-start gap-2 pr-3 pl-3 md:hidden">
          <div className="pointer-events-auto min-w-0 flex-1 rounded-btn bg-surface/95 shadow-sm [&_label]:sr-only">
            {searchInput('search-mobile')}
          </div>
          <FloatingButtonGroup
            items={[nearMeItem]}
            label="Điều khiển bản đồ"
            variant="floating"
            iconOnly
            tooltipSide="bottom"
            className="pointer-events-auto shrink-0"
          />
        </div>

        <div className="pointer-events-none absolute top-3 right-3 z-10 hidden md:block">
          <div className="pointer-events-auto">
            <FloatingButtonGroup
              items={mapControlItems}
              label="Điều khiển bản đồ"
              variant="floating"
              iconOnly
              tooltipSide="bottom"
            />
          </div>
        </div>

        {geoMessage && geoAlert('absolute top-[4.5rem] right-3 left-3 z-10 md:hidden')}

        <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden md:block">
          <div className="pointer-events-auto">{legend}</div>
        </div>

        {filtered.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 hidden place-items-center p-6 md:grid">
            <Card className="pointer-events-auto max-w-xs p-0 shadow-lg">
              <EmptyState
                title="Không có cơ sở trong vùng bản đồ này"
                description="Thử kéo bản đồ ra xa hơn hoặc xóa bớt bộ lọc."
                icon={<SearchX size={20} aria-hidden />}
                action={
                  <Button
                    type="button"
                    size="sm"
                    className="min-h-11"
                    onClick={resetFilters}
                  >
                    Xóa bộ lọc
                  </Button>
                }
                label="Không có cơ sở trong vùng bản đồ"
              />
            </Card>
          </div>
        )}

        {sheetLocation && (
          <div className="absolute inset-x-3 bottom-3 z-10 md:hidden">
            <Card className="max-h-[42dvh] overflow-y-auto p-4 shadow-lg">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink-soft">
                  {sheetLocation.id === selectedId ? 'Đang chọn trên bản đồ' : 'Gần nhất'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-11 shrink-0 px-2.5 text-sm"
                  onClick={openListView}
                >
                  <List size={16} aria-hidden />
                  Danh sách ({filtered.length})
                </Button>
              </div>
              <h2 className="m-0 text-base leading-snug font-semibold text-ink">
                {sheetLocation.name}
              </h2>
              <p className="mt-1 mb-0 text-sm text-ink-soft">
                {sheetLocation.categories
                  .map((category) => CATEGORIES[category].label)
                  .join(' · ')}
              </p>
              <p className="mt-1 mb-3 text-sm text-ink-soft">
                {sheetLocation.district} · {formatDistance(distanceFor(sheetLocation))} ·{' '}
                {sheetLocation.ageLabel}
              </p>
              <div className="flex gap-2">
                <Button asChild className="min-h-11 flex-1 text-sm">
                  <Link
                    to="/locations/$locationId"
                    params={{ locationId: sheetLocation.id }}
                    className="no-underline"
                  >
                    Xem chi tiết
                  </Link>
                </Button>
                <Button asChild variant="outline" className="min-h-11 text-sm">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${sheetLocation.lat},${sheetLocation.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="no-underline"
                  >
                    Chỉ đường
                  </a>
                </Button>
              </div>
            </Card>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="absolute inset-x-3 bottom-3 z-10 md:hidden">
            <Card className="items-center p-4 text-center shadow-lg">
              <p className="m-0 mb-2 text-sm text-ink">
                Không có cơ sở trong vùng bản đồ này.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-11"
                onClick={resetFilters}
              >
                Xóa bộ lọc
              </Button>
            </Card>
          </div>
        )}
      </section>

      <BottomSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        title="Bộ lọc tìm kiếm"
        description="Chọn loại hình hỗ trợ, khoảng cách và độ tuổi phù hợp với con."
        detents={[0.64]}
        closeLabel="Đóng bộ lọc"
      >
        <div id="filter-panel" className="space-y-4">
          {categoryFilter()}
          {secondaryFilterControls('mobile')}
          <div className="flex flex-col gap-2 pt-1">
            <Button type="button" onClick={() => setFiltersOpen(false)}>
              Xong
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetFilters()
                  setFiltersOpen(false)
                }}
              >
                Xóa bộ lọc
              </Button>
            )}
          </div>
        </div>
      </BottomSheet>
    </main>
  )
}
