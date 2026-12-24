import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { LoaderCircle, MapPinOff } from 'lucide-react'
import { CATEGORIES } from '@diemtua/core/lib/categories'
import { OSM_STYLE } from '../lib/mapStyle'
import type { LatLng, Bounds } from '@diemtua/core/lib/geo'
import type { Location } from '@diemtua/core/data/locations'

type Props = {
  locations: Location[]
  selectedId: string | null
  onSelect: (id: string) => void
  onBoundsChange?: (bounds: Bounds | null) => void
  userPos?: LatLng | null
  center?: LatLng
  zoom?: number
}

export default function SupportMap({
  locations,
  selectedId,
  onSelect,
  onBoundsChange,
  userPos,
  center = { lat: 10.7769, lng: 106.7009 },
  zoom = 11.4,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const maplibreRef = useRef<typeof import('maplibre-gl') | null>(null)
  const markersRef = useRef<Map<string, Marker>>(new Map())
  const userMarkerRef = useRef<Marker | null>(null)
  const skipFlyRef = useRef<string | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  const onSelectRef = useRef(onSelect)
  const onBoundsRef = useRef(onBoundsChange)
  useEffect(() => {
    onSelectRef.current = onSelect
    onBoundsRef.current = onBoundsChange
  })

  useEffect(() => {
    let cancelled = false
    let map: MapLibreMap | null = null
    let observer: ResizeObserver | null = null

    import('maplibre-gl')
      .then((mod) => {
        if (cancelled || !containerRef.current) return
        maplibreRef.current = mod
        mod.setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-gl-worker.mjs`)
        map = new mod.Map({
          container: containerRef.current,
          style: OSM_STYLE,
          center: [center.lng, center.lat],
          zoom,
          attributionControl: { compact: true },
        })
        map.addControl(new mod.NavigationControl({ showCompass: false }), 'top-right')
        mapRef.current = map

        const emitBounds = () => {
          if (!map) return
          const b = map.getBounds()
          onBoundsRef.current?.({
            north: b.getNorth(),
            south: b.getSouth(),
            east: b.getEast(),
            west: b.getWest(),
          })
        }

        map.on('load', () => {
          if (cancelled) return
          setReady(true)
          emitBounds()
        })
        map.on('error', (event) => {
          console.error('MapLibre error:', event.error ?? event)
        })
        map.on('moveend', emitBounds)

        observer = new ResizeObserver(() => {
          map?.resize()
        })
        observer.observe(containerRef.current)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })

    return () => {
      cancelled = true
      observer?.disconnect()
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current.clear()
      userMarkerRef.current?.remove()
      userMarkerRef.current = null
      map?.remove()
      mapRef.current = null
      maplibreRef.current = null
    }
    // Bản đồ chỉ khởi tạo một lần; thay đổi center/zoom không tạo lại bản đồ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!ready || !map || !maplibregl) return

    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current.clear()

    locations.forEach((loc) => {
      const primary = loc.categories[0] ?? 'medical'
      const config = CATEGORIES[primary]
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'map-marker'
      el.dataset.categories = loc.categories.join(',')
      el.dataset.selected = 'false'
      el.setAttribute('aria-pressed', 'false')
      el.style.backgroundColor = config.color
      el.textContent = config.glyph
      const categoryLabel = loc.categories
        .map((category) => CATEGORIES[category].label)
        .join(', ')
      el.setAttribute('aria-label', `${loc.name} — ${categoryLabel}`)
      el.title = `${loc.name} · ${categoryLabel}`
      el.addEventListener('click', (event) => {
        event.stopPropagation()
        skipFlyRef.current = loc.id
        onSelectRef.current(loc.id)
      })
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map)
      markersRef.current.set(loc.id, marker)
    })
    // Không phụ thuộc selectedId để không dựng lại marker (và mất focus) mỗi lần chọn.
  }, [locations, ready])

  useEffect(() => {
    if (!ready) return
    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement()
      const isSelected = id === selectedId
      el.dataset.selected = String(isSelected)
      el.setAttribute('aria-pressed', String(isSelected))
    })
    if (!selectedId) return
    if (skipFlyRef.current === selectedId) {
      skipFlyRef.current = null
      return
    }
    const selected = locations.find((loc) => loc.id === selectedId)
    const map = mapRef.current
    if (selected && map) {
      map.flyTo({
        center: [selected.lng, selected.lat],
        zoom: Math.max(map.getZoom(), 13.2),
        duration: 550,
      })
    }
  }, [selectedId, ready, locations])

  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!ready || !map || !maplibregl) return

    userMarkerRef.current?.remove()
    userMarkerRef.current = null
    if (!userPos) return

    const el = document.createElement('div')
    el.setAttribute('role', 'img')
    el.setAttribute('aria-label', 'Vị trí của bạn')
    el.title = 'Vị trí của bạn'
    el.style.width = '18px'
    el.style.height = '18px'
    el.style.borderRadius = '999px'
    el.style.background = 'var(--color-primary)'
    el.style.border = '3px solid var(--color-surface)'
    el.style.boxShadow =
      '0 0 0 6px color-mix(in srgb, var(--color-primary) 20%, transparent), 0 1px 4px rgba(32, 49, 46, 0.35)'
    userMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([userPos.lng, userPos.lat])
      .addTo(map)
    map.flyTo({ center: [userPos.lng, userPos.lat], zoom: 12.5, duration: 650 })
  }, [userPos, ready])

  return (
    <div className="relative h-full w-full bg-[var(--color-map-background)]">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="application"
        aria-label="Bản đồ các đơn vị hỗ trợ"
      />
      {!ready && !error && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 grid place-items-center bg-[var(--color-map-background)] text-sm text-ink-soft"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface/90 px-4 py-2 shadow-sm">
            <LoaderCircle size={18} aria-hidden className="animate-spin" />
            Đang tải bản đồ…
          </span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="absolute inset-0 grid place-items-center bg-[var(--color-map-background)] p-6 text-center"
        >
          <div className="max-w-sm rounded-card border border-line bg-surface p-5 shadow-sm">
            <MapPinOff size={24} aria-hidden className="mx-auto mb-2 text-ink-soft" />
            <p className="m-0 mb-1 font-semibold text-ink">
              Không thể tải bản đồ tương tác
            </p>
            <p className="m-0 text-sm leading-relaxed text-ink-soft">
              Trình duyệt này chưa hỗ trợ bản đồ. Bạn vẫn xem được đầy đủ danh sách cơ sở
              và thông tin chi tiết.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
