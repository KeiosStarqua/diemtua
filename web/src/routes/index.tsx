import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  Check,
  Crosshair,
  List,
  MapPin,
  Search,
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

  function handleSelect(id: string) {
    setSelectedId(id)
    setMobileView('map')
  }

  function resetFilters() {
    setQuery('')
    setActiveCategories([])
    setMaxDistance('all')
    setAgeFilter('all')
    setSyncBounds(false)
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
        className="pr-12 pl-10"
      />
      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Xóa từ khóa tìm kiếm"
          onClick={() => setQuery('')}
          className="absolute top-1/2 right-0.5 -translate-y-1/2 rounded-full text-ink-soft hover:bg-primary-soft"
        >
          <X size={16} aria-hidden />
        </Button>
      )}
    </div>
  )

  const filterPanel = (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Loại hình hỗ trợ</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo loại hình">
          {CATEGORY_ORDER.map((category) => {
            const active = activeCategories.includes(category)
            return (
              <Toggle
                key={category}
                variant="outline"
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
          className="mt-1"
        />
        <Label
          htmlFor="filter-sync-bounds"
          className="cursor-pointer items-start leading-snug font-normal text-ink-soft"
        >
          Chỉ hiện cơ sở trong vùng bản đồ đang xem
        </Label>
      </div>
    </div>
  )

  const legend = (
    <Card className="hidden max-w-xs p-3 text-xs shadow-sm md:block">
      <p className="mb-2 font-semibold text-ink">Chú giải loại hình</p>
      <ul className="m-0 list-none space-y-1.5 p-0">
        {CATEGORY_ORDER.map((category) => (
          <li key={category} className="flex items-center gap-2 text-ink-soft">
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
      <p className="mt-2 mb-0 leading-snug">
        Mỗi điểm có ký hiệu và nhãn chữ; màu chỉ hỗ trợ nhận diện.
      </p>
    </Card>
  )

  return (
    <main className="relative flex h-[calc(100dvh-4rem-3.5rem)] flex-col overflow-hidden md:h-[calc(100dvh-4rem)] md:flex-row">
      <aside
        aria-label="Tìm kiếm và danh sách cơ sở"
        className={`absolute inset-0 z-20 flex-col bg-background md:static md:z-auto md:flex md:w-[400px] md:shrink-0 md:border-r md:border-line ${
          mobileView === 'list' ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="border-b border-line p-4">
          <div className="mb-3 flex items-center justify-between gap-2 md:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileView('map')}
            >
              <MapPin size={16} aria-hidden />
              Xem bản đồ
            </Button>
            <span className="text-sm font-medium text-ink-soft">
              {filtered.length} cơ sở
            </span>
          </div>
          <p className="m-0 text-xs font-semibold tracking-wide text-primary uppercase">
            Bản đồ hỗ trợ
          </p>
          <h1 className="mt-1 mb-2 text-2xl leading-tight font-semibold text-ink">
            Tìm sự hỗ trợ phù hợp cho con
          </h1>
          <p className="mt-0 mb-3 text-sm text-ink-soft">
            Đơn vị y khoa, lượng giá và giáo dục đặc biệt gần bạn. Không cần đăng nhập để xem.
          </p>

          {searchInput('search-sidebar', 'mb-2')}

          <Button
            type="button"
            variant="outline"
            className="mb-3 w-full"
            onClick={handleNearMe}
            disabled={locating}
          >
            <Crosshair size={18} aria-hidden />
            {locating ? 'Đang xác định vị trí…' : 'Tìm cơ sở gần tôi'}
          </Button>

          {geoMessage && (
            <Alert
              role="status"
              className="mb-3 border-warning/30 bg-warning/10 px-3 py-2 text-warning"
            >
              <AlertDescription className="text-warning">{geoMessage}</AlertDescription>
            </Alert>
          )}

          {filterPanel}
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <p className="m-0 text-sm font-medium text-ink" role="status" aria-live="polite">
            {filtered.length} cơ sở phù hợp
            {userPos ? ' · tính từ vị trí của bạn' : ' · dữ liệu minh họa'}
          </p>
          {(activeFilterCount > 0 || query) && (
            <Button
              type="button"
              variant="link"
              className="h-auto min-h-0 p-0 text-sm font-medium underline"
              onClick={resetFilters}
            >
              Xóa bộ lọc
            </Button>
          )}
        </div>

        <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="mt-0 mb-2 font-semibold text-ink">
                Chưa tìm thấy cơ sở phù hợp trong vùng này
              </p>
              <p className="mt-0 mb-4 text-sm text-ink-soft">
                Thử kéo bản đồ ra xa hơn, bỏ lọc vùng bản đồ hoặc xóa bớt điều kiện.
              </p>
              <Button type="button" onClick={resetFilters}>
                Mở rộng tìm kiếm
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
          <p className="m-0 px-1 pt-1 text-xs leading-relaxed text-ink-soft">
            Thông tin cơ sở trong bản demo là dữ liệu minh họa. “Đã xác minh”
            không phải chứng nhận chất lượng điều trị.
          </p>
        </div>
      </aside>

      <section
        aria-label="Bản đồ tương tác"
        className="relative flex-1 overflow-hidden"
      >
        <SupportMap
          locations={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onBoundsChange={setBounds}
          userPos={userPos}
        />

        <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex gap-2 px-3 md:hidden">
          <div className="pointer-events-auto flex-1 rounded-btn bg-surface/95 p-1 shadow-sm">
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
            aria-label="Tìm cơ sở gần tôi"
            className="pointer-events-auto shrink-0 shadow-sm"
          >
            <Crosshair size={20} aria-hidden />
          </Button>
        </div>

        {geoMessage && (
          <Alert
            role="status"
            className="absolute top-16 right-3 left-3 z-10 border-warning/30 bg-surface/95 px-3 py-2 text-warning shadow-sm md:hidden"
          >
            <AlertDescription className="text-warning">{geoMessage}</AlertDescription>
          </Alert>
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden md:block">
          <div className="pointer-events-auto">{legend}</div>
        </div>

        {sheetLocation && (
          <div className="absolute inset-x-3 bottom-3 z-10 md:hidden">
            <Card className="max-h-[42dvh] overflow-y-auto p-4 shadow-lg">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                  {sheetLocation.id === selectedId ? 'Đang chọn' : 'Gần nhất'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-9 px-2 py-1 text-sm"
                  onClick={() => setMobileView('list')}
                >
                  <List size={16} aria-hidden />
                  Danh sách ({filtered.length})
                </Button>
              </div>
              <h2 className="m-0 text-base font-semibold text-ink">
                {sheetLocation.name}
              </h2>
              <p className="mt-1 mb-0 text-sm text-ink-soft">
                {sheetLocation.categories
                  .map((category) => CATEGORIES[category].label)
                  .join(' · ')}
              </p>
              <p className="mt-1 mb-3 text-sm text-ink-soft">
                {sheetLocation.district} · {sheetLocation.ageLabel}
              </p>
              <div className="flex gap-2">
                <Button asChild className="flex-1 text-sm">
                  <Link
                    to="/locations/$locationId"
                    params={{ locationId: sheetLocation.id }}
                    className="no-underline"
                  >
                    Xem chi tiết
                  </Link>
                </Button>
                <Button asChild variant="outline" className="text-sm">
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

        {!sheetLocation && filtered.length === 0 && (
          <div className="absolute inset-x-3 bottom-3 z-10 md:hidden">
            <Card className="p-4 text-center text-sm text-ink-soft shadow-lg">
              Không có cơ sở trong vùng bản đồ này.{' '}
              <Button
                type="button"
                variant="link"
                onClick={resetFilters}
                className="h-auto min-h-0 p-0 text-sm font-semibold underline"
              >
                Mở rộng tìm kiếm
              </Button>
            </Card>
          </div>
        )}
      </section>
    </main>
  )
}
