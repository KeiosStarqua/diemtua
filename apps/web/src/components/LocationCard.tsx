import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  LoaderCircle,
  MapPin,
  MapPinned,
  Navigation,
} from 'lucide-react'
import type { Location } from '@diemtua/core/data/locations'
import { VERIFICATION } from '@diemtua/core/lib/categories'
import { formatDistance } from '@diemtua/core/lib/geo'
import { useApp } from '../lib/store'
import {
  CategoryBadge,
  Stars,
  VerificationBadge,
  aggregateRating,
} from './ui'
import { Tooltip } from './arc/tooltip/tooltip'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card } from './ui/card'

type Props = {
  location: Location
  distanceKm?: number
  selected?: boolean
  onSelect?: (id: string) => void
}

export default function LocationCard({
  location,
  distanceKm,
  selected = false,
  onSelect,
}: Props) {
  const { savedIds, toggleSaved, verificationOverrides, reviews } = useApp()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const saved = savedIds.includes(location.id)
  const verification = verificationOverrides[location.id] ?? location.verification
  const verificationInfo = VERIFICATION[verification]
  const locationReviews = reviews.filter(
    (review) => review.locationId === location.id && review.status !== 'pending',
  )
  const rating = aggregateRating(locationReviews)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`

  async function handleToggleSaved() {
    if (saving) return
    setSaving(true)
    setSaveError('')
    try {
      await toggleSaved(location.id)
    } catch {
      setSaveError('Không lưu được địa điểm. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card
      role="article"
      aria-labelledby={`location-${location.id}-name`}
      aria-current={selected ? 'true' : undefined}
      className={`p-4 transition ${onSelect ? 'cursor-pointer' : ''} hover:border-primary focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 ${
        selected ? 'border-primary bg-primary-soft/20 ring-2 ring-primary/25' : ''
      }`}
      onClick={() => onSelect?.(location.id)}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {location.categories.map((category) => (
          <CategoryBadge key={category} category={category} />
        ))}
        <Tooltip content={verificationInfo.description}>
          <span
            tabIndex={0}
            className="inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <VerificationBadge status={verification} showHelp={false} />
          </span>
        </Tooltip>
        {selected && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            <MapPinned size={14} aria-hidden />
            Đang chọn trên bản đồ
          </span>
        )}
      </div>

      <div className="flex items-start justify-between gap-1">
        <h2
          id={`location-${location.id}-name`}
          className="m-0 min-w-0 flex-1 text-base leading-snug font-semibold break-words text-ink"
        >
          <Link
            to="/locations/$locationId"
            params={{ locationId: location.id }}
            className="text-ink no-underline hover:text-primary"
            onClick={(event) => event.stopPropagation()}
          >
            {location.name}
          </Link>
        </h2>
        <div className="flex shrink-0 items-start">
          {onSelect && (
            <Tooltip content="Xem trên bản đồ">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="-mt-1 shrink-0 text-ink-soft hover:text-primary"
                aria-label={`Xem ${location.name} trên bản đồ`}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect(location.id)
                }}
              >
                <MapPinned size={20} aria-hidden />
              </Button>
            </Tooltip>
          )}
          <Tooltip content={saved ? 'Bỏ lưu địa điểm' : 'Lưu địa điểm'}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={`-mt-1 shrink-0 hover:text-primary ${
                saved ? 'text-primary' : 'text-ink-soft'
              }`}
              aria-label={saved ? 'Bỏ lưu địa điểm' : 'Lưu địa điểm'}
              aria-pressed={saved}
              aria-busy={saving}
              disabled={saving}
              onClick={(event) => {
                event.stopPropagation()
                void handleToggleSaved()
              }}
            >
              {saving ? (
                <LoaderCircle
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden
                />
              ) : saved ? (
                <BookmarkCheck size={20} aria-hidden />
              ) : (
                <Bookmark size={20} aria-hidden />
              )}
            </Button>
          </Tooltip>
        </div>
      </div>

      {saveError && (
        <p role="alert" className="mt-1.5 mb-0 text-sm text-error">
          {saveError}
        </p>
      )}

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
        {rating !== null ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Stars
                value={rating}
                label={`Điểm đánh giá trung bình ${rating.toFixed(1).replace('.', ',')} trên 5 sao`}
              />
              <span aria-hidden>{rating.toFixed(1).replace('.', ',')}</span>
            </span>
            <span>({locationReviews.length} đánh giá)</span>
          </>
        ) : (
          <span>Chưa có đánh giá</span>
        )}
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} aria-hidden className="shrink-0" />
          {location.district}
        </span>
        {distanceKm !== undefined && (
          <>
            <span aria-hidden>·</span>
            <span>{formatDistance(distanceKm)}</span>
          </>
        )}
        <span aria-hidden>·</span>
        <span>
          <span className="sr-only">Độ tuổi hỗ trợ: </span>
          {location.ageLabel}
        </span>
      </div>

      <p className="mt-2 mb-0 text-sm leading-relaxed break-words text-ink-soft">
        {location.address}
      </p>
      <p className="mt-1 mb-0 flex items-start gap-1.5 text-sm text-ink-soft">
        <Clock size={14} aria-hidden className="mt-0.5 shrink-0" />
        <span>
          <span className="sr-only">Giờ làm việc: </span>
          {location.hours}
        </span>
      </p>

      <ul
        aria-label="Dịch vụ hỗ trợ"
        className="mt-3 flex list-none flex-wrap gap-1.5 p-0"
      >
        {location.services.slice(0, 3).map((service) => (
          <li key={service} className="max-w-full">
            <Badge
              variant="secondary"
              className="max-w-full bg-background px-2.5 py-1 text-sm leading-snug font-normal whitespace-normal text-ink-soft"
            >
              {service}
            </Badge>
          </li>
        ))}
        {location.services.length > 3 && (
          <li>
            <Badge
              variant="secondary"
              className="bg-background px-2.5 py-1 text-sm font-normal text-ink-soft"
            >
              +{location.services.length - 3}
            </Badge>
          </li>
        )}
      </ul>

      <div
        className="mt-4 flex flex-wrap gap-2"
        onClick={(event) => event.stopPropagation()}
      >
        <Button asChild className="min-h-11 flex-1 basis-32 text-sm">
          <Link
            to="/locations/$locationId"
            params={{ locationId: location.id }}
            className="no-underline"
          >
            Xem chi tiết
          </Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11 text-sm">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="no-underline"
            aria-label={`Chỉ đường đến ${location.name}`}
          >
            <Navigation size={16} aria-hidden />
            Chỉ đường
          </a>
        </Button>
      </div>
    </Card>
  )
}
