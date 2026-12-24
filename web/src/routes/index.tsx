import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  Check,
  Crosshair,
  List,
  LoaderCircle,
  MapPin,
  Search,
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
} from '../lib/categories'
import {
  DEFAULT_CENTER,
  formatDistance,
  haversineKm,
  inBounds,
  type Bounds,
  type LatLng,
} from '../lib/geo'
import { LOCATIONS } from '../data/locations'
import { CategoryIcon } from '../components/ui'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Checkbox } from '../components/ui/checkbox'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import { Toggle } from '../components/ui/toggle'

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

function Home() {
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

  const origin = userPos ?? DEFAULT_CENTER

  const distanceFor = (loc: { lat: number; lng: number }) =>
    haversineKm(origin, { lat: loc.lat, lng: loc.lng })

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return LOCATIONS.filter((loc) => {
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
  }, [query, activeCategories, ageFilter, maxDistance, bounds, syncBounds, userPos])

  function toggleCategory(category: Category) {
    setActiveCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    )
  }

  function handleNearMe() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage('Trình duyệt này không hỗ trợ định vị. Bạn có thể tìm theo quận ở ô tìm kiếm.')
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
      },
      () => {
        setLocating(false)
        setGeoMessage(
          'Không lấy được vị trí hiện tại. Bạn vẫn có thể tìm theo tên cơ sở, dịch vụ hoặc khu vực.',
        )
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
      document.getElementById('show-map-button')?.focus()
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
    setSyncBounds(false)
    setSelectedId(null)
  }

  const activeFilterCount =
    activeCategories.length +
    (maxDistance !== 'all' ? 1 : 0) +
    (ageFilter !== 'all' ? 1 : 0)

  const sheetLocation =
    filtered.find((loc) => loc.id === selectedId) ?? filtered[0] ?? null

  const searchInput = (id: string, className = '') => (
    <div className={`relative ${className}`}>
      <Label htmlFor={id} className="sr-only">
        Tìm theo tên cơ sở, dịch vụ hoặc khu vực
      </Label>
      <Search
        size={18}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-ink-soft"
      />
      <Input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tên cơ sở, dịch vụ, khu vực…"
        autoComplete="off"
        className="pr-12 pl-10"
      />
      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Xóa từ khóa tìm kiếm"
          onClick={() => setQuery('')}
          className="absolute top-1/2 right-0.5 -translate-y-1/2 rounded-btn text-ink-soft hover:bg-primary-soft"
        >
          <X size={18} aria-hidden />
        </Button>
      )}
    </div>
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

  const filterPanel = (
    <div className="space-y-4">
      <div>
        <p id="filter-category-label" className="mb-2 text-sm font-medium text-ink">
          Loại hình hỗ trợ
        </p>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-labelledby="filter-category-label"
        >
          {CATEGORY_ORDER.map((category) => {
            const active = activeCategories.includes(category)
            return (
              <Toggle
                key={category}
                variant="outline"
                className="min-h-11"
                pressed={active}
                onPressedChange={() => toggleCategory(category)}
              >
                <CategoryIcon category={category} size={14} />
                {CATEGORIES[category].short}
                {active && <Check size={14} aria-hidden />}
              </Toggle>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="filter-distance" className="mb-1.5">
            Khoảng cách
          </Label>
          <Select
            value={maxDistance}
            onValueChange={(value) => setMaxDistance(value as DistanceFilter)}
          >
            <SelectTrigger id="filter-distance">
              <SelectValue>
                {DISTANCE_OPTIONS.find((option) => option.value === maxDistance)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {DISTANCE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="filter-age" className="mb-1.5">
            Độ tuổi hỗ trợ
          </Label>
          <Select
            value={ageFilter}
            onValueChange={(value) => setAgeFilter(value as AgeFilter)}
          >
            <SelectTrigger id="filter-age">
              <SelectValue>
                {AGE_OPTIONS.find((option) => option.value === ageFilter)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {AGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <Checkbox
          id="filter-sync-bounds"
          checked={syncBounds}
          onCheckedChange={(checked) => setSyncBounds(checked === true)}
          className="mt-0.5 size-5"
        />
        <Label
          htmlFor="filter-sync-bounds"
          className="cursor-pointer items-start py-0.5 leading-snug font-normal text-ink"
        >
          Chỉ hiện cơ sở trong vùng bản đồ đang xem
        </Label>
      </div>
    </div>
  )

  const legend = (
    <Card className="hidden max-w-xs p-3 text-sm shadow-sm md:block">
      <p className="m-0 mb-2 font-semibold text-ink">Chú giải loại hình</p>
      <ul className="m-0 list-none space-y-1.5 p-0">
        {CATEGORY_ORDER.map((category) => (
          <li key={category} className="flex items-center gap-2 text-ink">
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
      <p className="mt-2 mb-0 text-ink-soft leading-snug">
        Mỗi điểm có ký hiệu và nhãn chữ; màu chỉ hỗ trợ nhận diện.
      </p>
    </Card>
  )

  return (
    <main className="relative flex h-[calc(100dvh-var(--layout-nav-height)-3.5rem)] flex-col overflow-hidden md:h-[calc(100dvh-var(--layout-nav-height))] md:flex-row">
      <aside
        aria-label="Tìm kiếm và danh sách cơ sở"
        className={`absolute inset-0 z-20 flex-col overflow-y-auto bg-background md:static md:z-auto md:flex md:w-[400px] md:shrink-0 md:overflow-hidden md:border-r md:border-line ${
          mobileView === 'list' ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="shrink-0 border-b border-line p-4">
          <div className="mb-3 flex items-center justify-between gap-2 md:hidden">
            <Button
              id="show-map-button"
              type="button"
              variant="outline"
              size="sm"
              onClick={openMapView}
            >
              <MapPin size={16} aria-hidden />
              Xem bản đồ
            </Button>
          </div>
          <h1 className="m-0 text-2xl leading-tight font-semibold tracking-tight text-balance text-ink">
            Tìm sự hỗ trợ phù hợp cho con
          </h1>
          <p className="mt-1.5 mb-3 text-sm leading-relaxed text-ink-soft">
            Đơn vị y khoa, lượng giá và giáo dục đặc biệt gần bạn. Không cần đăng nhập để xem.
          </p>

          {searchInput('search-sidebar')}

          <div className="mt-2 flex items-stretch gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-w-0 flex-1"
              onClick={handleNearMe}
              disabled={locating}
              aria-busy={locating}
            >
              {locating ? (
                <LoaderCircle className="animate-spin" aria-hidden />
              ) : (
                <Crosshair aria-hidden />
              )}
              <span className="truncate">
                {locating ? 'Đang xác định vị trí…' : 'Tìm cơ sở gần tôi'}
              </span>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 md:hidden"
              aria-expanded={filtersOpen}
              aria-controls="filter-panel"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal aria-hidden />
              Bộ lọc
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-primary-soft px-1.5 text-xs font-semibold text-primary-hover">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {geoMessage && geoAlert('mt-3')}

          <div
            id="filter-panel"
            className={`mt-4 ${filtersOpen ? 'block' : 'hidden'} md:block`}
          >
            {filterPanel}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-line px-4 py-2.5">
          <p
            className="m-0 min-w-0 flex-1 basis-48 text-sm font-medium text-ink"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {filtered.length} cơ sở phù hợp
            {userPos ? ' · tính từ vị trí của bạn' : ' · dữ liệu minh họa'}
          </p>
          {(activeFilterCount > 0 || query) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11 shrink-0 px-2.5 text-sm font-semibold"
              onClick={resetFilters}
            >
              Xóa bộ lọc
            </Button>
          )}
        </div>

        <div className="space-y-3 p-4 md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain">
          {filtered.length === 0 ? (
            <Card className="items-center p-6 text-center">
              <span
                className="mb-3 grid size-11 place-items-center rounded-full bg-background text-ink-soft"
                aria-hidden
              >
                <SearchX size={20} />
              </span>
              <p className="m-0 mb-1.5 font-semibold text-ink">
                Chưa tìm thấy cơ sở phù hợp trong vùng này
              </p>
              <p className="m-0 mb-4 text-sm leading-relaxed text-ink-soft">
                Thử kéo bản đồ ra xa hơn, bỏ lọc vùng bản đồ hoặc xóa bớt điều kiện.
              </p>
              <Button type="button" onClick={resetFilters}>
                Xóa bộ lọc
              </Button>
            </Card>
          ) : (
            filtered.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                distanceKm={distanceFor(location)}
                selected={location.id === selectedId}
                onSelect={handleSelect}
              />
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

        <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex items-start gap-2 pr-16 pl-3 md:hidden">
          <div className="pointer-events-auto min-w-0 flex-1 rounded-btn bg-surface/95 p-1 shadow-sm">
            {searchInput(
              'search-mobile',
              '[&_input]:border-0 [&_input]:bg-transparent [&_input]:shadow-none',
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleNearMe}
            disabled={locating}
            aria-busy={locating}
            aria-label={locating ? 'Đang xác định vị trí…' : 'Tìm cơ sở gần tôi'}
            className="pointer-events-auto shrink-0 shadow-sm"
          >
            {locating ? (
              <LoaderCircle className="animate-spin" aria-hidden />
            ) : (
              <Crosshair size={20} aria-hidden />
            )}
          </Button>
        </div>

        {geoMessage && geoAlert('absolute top-[4.5rem] right-3 left-3 z-10 md:hidden')}

        <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden md:block">
          <div className="pointer-events-auto">{legend}</div>
        </div>

        {filtered.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 hidden place-items-center p-6 md:grid">
            <Card className="pointer-events-auto max-w-xs items-center p-5 text-center shadow-lg">
              <p className="m-0 mb-1.5 font-semibold text-ink">
                Không có cơ sở trong vùng bản đồ này
              </p>
              <p className="m-0 mb-4 text-sm leading-relaxed text-ink-soft">
                Thử kéo bản đồ ra xa hơn hoặc xóa bớt bộ lọc.
              </p>
              <Button type="button" size="sm" className="min-h-11" onClick={resetFilters}>
                Xóa bộ lọc
              </Button>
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
    </main>
  )
}
