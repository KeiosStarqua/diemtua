import { useEffect, useRef, useState } from 'react'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { OSM_STYLE } from '../lib/mapStyle'
import type { LatLng } from '../lib/geo'

type Props = {
  value: LatLng | null
  onChange: (point: LatLng) => void
}

export default function LocationPickerMap({ value, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const maplibreRef = useRef<typeof import('maplibre-gl') | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const onChangeRef = useRef(onChange)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    let cancelled = false
    let map: MapLibreMap | null = null

    import('maplibre-gl')
      .then((mod) => {
        if (cancelled || !containerRef.current) return
        maplibreRef.current = mod
        mod.setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-gl-worker.mjs`)
        map = new mod.Map({
          container: containerRef.current,
          style: OSM_STYLE,
          center: [106.7009, 10.7769],
          zoom: 11.4,
          attributionControl: { compact: true },
        })
        mapRef.current = map
        map.on('load', () => {
          if (!cancelled) setReady(true)
        })
        map.on('click', (event) => {
          onChangeRef.current({ lat: event.lngLat.lat, lng: event.lngLat.lng })
        })
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })

    return () => {
      cancelled = true
      markerRef.current?.remove()
      markerRef.current = null
      map?.remove()
      mapRef.current = null
      maplibreRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!ready || !map || !maplibregl) return
    markerRef.current?.remove()
    markerRef.current = null
    if (!value) return
    const el = document.createElement('div')
    el.className = 'map-marker'
    el.style.backgroundColor = '#176B60'
    el.textContent = '✓'
    markerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([value.lng, value.lat])
      .addTo(map)
  }, [value, ready])

  if (error) {
    return (
      <p className="m-0 rounded-btn border border-line bg-background p-4 text-sm text-ink-soft">
        Không thể tải bản đồ chọn vị trí. Bạn có thể nhập toạ độ bên dưới.
      </p>
    )
  }

  return (
    <div>
      <div className="relative h-64 overflow-hidden rounded-card border border-line">
        <div ref={containerRef} className="h-full w-full" />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-primary-soft text-sm text-ink-soft">
            Đang tải bản đồ…
          </div>
        )}
      </div>
      <p className="mt-2 mb-0 text-xs text-ink-soft">
        Nhấn vào bản đồ để chọn vị trí cơ sở.
        {value
          ? ` Đã chọn: ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}`
          : ' Chưa chọn vị trí.'}
      </p>
    </div>
  )
}
