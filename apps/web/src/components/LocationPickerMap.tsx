import { useEffect, useId, useRef, useState } from 'react'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { MapPin } from 'lucide-react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { OSM_STYLE } from '../lib/mapStyle'
import type { LatLng } from '@diemtua/core/lib/geo'
import { Input } from './ui/input'
import { Label } from './ui/label'

type Props = {
  value: LatLng | null
  onChange: (point: LatLng) => void
}

function parseCoordinate(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

function formatCoordinate(value: number): string {
  return value.toFixed(5)
}

function createCheckIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', '16')
  svg.setAttribute('height', '16')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '3')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M20 6 9 17l-5-5')
  svg.appendChild(path)
  return svg
}

export default function LocationPickerMap({ value, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const maplibreRef = useRef<typeof import('maplibre-gl') | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const onChangeRef = useRef(onChange)
  const lastEmittedRef = useRef<LatLng | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)
  const [latInput, setLatInput] = useState(value ? formatCoordinate(value.lat) : '')
  const [lngInput, setLngInput] = useState(value ? formatCoordinate(value.lng) : '')
  const [coordError, setCoordError] = useState('')

  const id = useId()
  const latId = `${id}-lat`
  const lngId = `${id}-lng`
  const coordHintId = `${id}-coord-hint`
  const coordErrorId = `${id}-coord-error`
  const mapHelpId = `${id}-map-help`

  useEffect(() => {
    onChangeRef.current = onChange
  })

  // Đồng bộ ô nhập khi chọn trên bản đồ, nhưng không ghi đè lúc người dùng đang gõ.
  useEffect(() => {
    if (!value) {
      lastEmittedRef.current = null
      setLatInput('')
      setLngInput('')
      setCoordError('')
      return
    }
    const emitted = lastEmittedRef.current
    if (emitted && emitted.lat === value.lat && emitted.lng === value.lng) {
      lastEmittedRef.current = null
      return
    }
    lastEmittedRef.current = null
    setLatInput(formatCoordinate(value.lat))
    setLngInput(formatCoordinate(value.lng))
    setCoordError('')
  }, [value])

  useEffect(() => {
    let cancelled = false
    let map: MapLibreMap | null = null
    let observer: ResizeObserver | null = null
    const container = containerRef.current

    import('maplibre-gl')
      .then((mod) => {
        if (cancelled || !container) return
        maplibreRef.current = mod
        mod.setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-gl-worker.mjs`)
        map = new mod.Map({
          container,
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
        observer = new ResizeObserver(() => {
          map?.resize()
        })
        observer.observe(container)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })

    return () => {
      cancelled = true
      observer?.disconnect()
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
    el.dataset.selected = 'true'
    el.style.backgroundColor = 'var(--color-primary)'
    el.style.color = 'var(--color-primary-foreground)'
    el.style.pointerEvents = 'none'
    el.setAttribute('aria-hidden', 'true')
    el.appendChild(createCheckIcon())
    markerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([value.lng, value.lat])
      .addTo(map)
  }, [value, ready])

  function validateCoords(latRaw: string, lngRaw: string, announceIncomplete: boolean) {
    const latText = latRaw.trim()
    const lngText = lngRaw.trim()
    if (!latText && !lngText) {
      setCoordError('')
      return
    }
    if (!latText || !lngText) {
      setCoordError(announceIncomplete ? 'Vui lòng nhập đủ cả vĩ độ và kinh độ.' : '')
      return
    }
    const lat = parseCoordinate(latText)
    const lng = parseCoordinate(lngText)
    if (lat === null || lng === null) {
      setCoordError('Toạ độ không hợp lệ. Vui lòng nhập số thập phân, ví dụ 10.7769 và 106.7009.')
      return
    }
    if (lat < -90 || lat > 90) {
      setCoordError('Vĩ độ phải nằm trong khoảng -90 đến 90.')
      return
    }
    if (lng < -180 || lng > 180) {
      setCoordError('Kinh độ phải nằm trong khoảng -180 đến 180.')
      return
    }
    setCoordError('')
    lastEmittedRef.current = { lat, lng }
    onChange({ lat, lng })
  }

  const coordDescribedBy = coordError ? `${coordHintId} ${coordErrorId}` : coordHintId

  return (
    <div className="space-y-4">
      <div>
        <div className="relative h-64 overflow-hidden rounded-card border border-line bg-primary-soft">
          {error ? (
            <div
              role="status"
              className="grid h-full place-items-center bg-background p-4 text-center text-sm text-ink-soft"
            >
              Không thể tải bản đồ chọn vị trí. Bạn vẫn có thể nhập vĩ độ và kinh độ bên dưới.
            </div>
          ) : (
            <>
              <div
                ref={containerRef}
                className="h-full w-full"
                role="application"
                aria-label="Bản đồ chọn vị trí cơ sở"
                aria-describedby={mapHelpId}
              />
              {!ready && (
                <div
                  role="status"
                  className="pointer-events-none absolute inset-0 grid place-items-center bg-primary-soft text-sm text-primary-hover"
                >
                  Đang tải bản đồ…
                </div>
              )}
            </>
          )}
        </div>
        <p id={mapHelpId} className="mt-2 mb-0 text-sm text-ink-soft">
          Nhấn vào bản đồ để chọn vị trí cơ sở. Bạn cũng có thể nhập vĩ độ và kinh độ bên dưới
          bằng bàn phím.
        </p>
      </div>

      <div className="rounded-btn border border-line bg-background p-3 sm:p-4">
        <p className="m-0 mb-3 text-sm font-medium text-ink">Hoặc nhập toạ độ thủ công</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <Label htmlFor={latId} className="mb-1.5">
              Vĩ độ
            </Label>
            <Input
              id={latId}
              type="number"
              inputMode="decimal"
              step="any"
              min={-90}
              max={90}
              value={latInput}
              onChange={(event) => {
                const next = event.target.value
                setLatInput(next)
                validateCoords(next, lngInput, false)
              }}
              onBlur={() => validateCoords(latInput, lngInput, true)}
              placeholder="10.7769"
              aria-invalid={coordError ? true : undefined}
              aria-describedby={coordDescribedBy}
            />
          </div>
          <div className="min-w-0">
            <Label htmlFor={lngId} className="mb-1.5">
              Kinh độ
            </Label>
            <Input
              id={lngId}
              type="number"
              inputMode="decimal"
              step="any"
              min={-180}
              max={180}
              value={lngInput}
              onChange={(event) => {
                const next = event.target.value
                setLngInput(next)
                validateCoords(latInput, next, false)
              }}
              onBlur={() => validateCoords(latInput, lngInput, true)}
              placeholder="106.7009"
              aria-invalid={coordError ? true : undefined}
              aria-describedby={coordDescribedBy}
            />
          </div>
        </div>
        <p id={coordHintId} className="mt-2 mb-0 text-xs text-ink-soft">
          Vĩ độ từ -90 đến 90, kinh độ từ -180 đến 180. Nhập số thập phân, ví dụ 10.7769 và
          106.7009.
        </p>
        {coordError && (
          <p id={coordErrorId} role="alert" className="mt-2 mb-0 text-sm font-medium text-error">
            {coordError}
          </p>
        )}
      </div>

      <p className="m-0 flex items-start gap-1.5 text-sm text-ink-soft">
        <MapPin
          size={16}
          aria-hidden
          className={
            value ? 'mt-0.5 shrink-0 text-primary' : 'mt-0.5 shrink-0 text-ink-soft'
          }
        />
        <span>
          {value
            ? `Vị trí đã chọn: vĩ độ ${value.lat.toFixed(5)}, kinh độ ${value.lng.toFixed(5)}.`
            : 'Chưa chọn vị trí.'}
        </span>
      </p>
    </div>
  )
}
