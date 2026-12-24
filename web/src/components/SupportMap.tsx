import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { CATEGORIES } from '../lib/categories'
import type { LatLng, Bounds } from '../lib/geo'
import type { Location } from '../data/locations'

type Props = {
  locations: Location[]
  selectedId: string | null
  onSelect: (id: string) => void
  onBoundsChange?: (bounds: Bounds | null) => void
  userPos?: LatLng | null
  center?: LatLng
  zoom?: number
}

export const OSM_STYLE = {
  version: 8 as const,
  sources: {
    osm: {
      type: 'raster' as const,
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© Người đóng góp OpenStreetMap',
    },
  },
  layers: [{ id: 'osm', type: 'raster' as const, source: 'osm' }],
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
      el.dataset.selected = String(loc.id === selectedId)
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
  }, [locations, ready, selectedId])

  useEffect(() => {
    if (!ready) return
    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement()
      el.dataset.selected = String(id === selectedId)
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
    el.style.width = '18px'
    el.style.height = '18px'
    el.style.borderRadius = '999px'
    el.style.background = '#176B60'
    el.style.border = '3px solid #fff'
    el.style.boxShadow = '0 0 0 6px rgba(23,107,96,0.2)'
    el.setAttribute('aria-label', 'Vị trí của bạn')
    el.title = 'Vị trí của bạn'
    userMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([userPos.lng, userPos.lat])
      .addTo(map)
    map.flyTo({ center: [userPos.lng, userPos.lat], zoom: 12.5, duration: 650 })
  }, [userPos, ready])

  return (
    <div className="relative h-full w-full bg-primary-soft">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="application"
        aria-label="Bản đồ các đơn vị hỗ trợ"
      />
      {!ready && !error && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-primary-soft text-sm text-ink-soft">
          Đang tải bản đồ…
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-ink-soft">
          Không thể tải bản đồ tương tác trong trình duyệt này. Danh sách cơ
          sở bên cạnh vẫn đầy đủ thông tin.
        </div>
      )}
    </div>
  )
}
