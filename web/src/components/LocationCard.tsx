import { Link } from '@tanstack/react-router'
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  MapPin,
  Navigation,
} from 'lucide-react'
import type { Location } from '../data/locations'
import { formatDistance } from '../lib/geo'
import { useApp } from '../lib/store'
import {
  CategoryBadge,
  Stars,
  VerificationBadge,
  aggregateRating,
} from './ui'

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
  const { savedIds, toggleSaved, verificationOverrides } = useApp()
  const saved = savedIds.includes(location.id)
  const verification = verificationOverrides[location.id] ?? location.verification
  const rating = aggregateRating(location.reviews)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`

  return (
    <article
      className={`card cursor-pointer p-4 transition hover:border-primary ${
        selected ? 'border-primary ring-2 ring-primary/25' : ''
      }`}
      onClick={() => onSelect?.(location.id)}
      aria-current={selected ? 'true' : undefined}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {location.categories.map((category) => (
          <CategoryBadge key={category} category={category} />
        ))}
        <VerificationBadge status={verification} />
      </div>

      <div className="flex items-start justify-between gap-2">
        <h3 className="m-0 text-base font-semibold leading-snug text-ink">
          <Link
            to="/locations/$locationId"
            params={{ locationId: location.id }}
            className="text-ink no-underline hover:text-primary"
            onClick={(event) => event.stopPropagation()}
          >
            {location.name}
          </Link>
        </h3>
        <button
          type="button"
          className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-btn text-ink-soft hover:bg-primary-soft hover:text-primary"
          aria-label={saved ? 'Bỏ lưu địa điểm' : 'Lưu địa điểm'}
          aria-pressed={saved}
          title={saved ? 'Bỏ lưu địa điểm' : 'Lưu địa điểm'}
          onClick={(event) => {
            event.stopPropagation()
            toggleSaved(location.id)
          }}
        >
          {saved ? (
            <BookmarkCheck size={20} aria-hidden />
          ) : (
            <Bookmark size={20} aria-hidden />
          )}
        </button>
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
        {rating !== null ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Stars value={rating} />
              {rating.toFixed(1).replace('.', ',')}
            </span>
            <span>({location.reviews.length} đánh giá)</span>
          </>
        ) : (
          <span>Chưa có đánh giá</span>
        )}
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} aria-hidden />
          {location.district}
        </span>
        {distanceKm !== undefined && (
          <>
            <span aria-hidden>·</span>
            <span>{formatDistance(distanceKm)}</span>
          </>
        )}
      </div>

      <p className="mt-2 mb-0 text-sm text-ink-soft">{location.address}</p>
      <p className="mt-1 mb-0 flex items-center gap-1.5 text-sm text-ink-soft">
        <Clock size={14} aria-hidden />
        <span className="sr-only">Giờ làm việc: </span>
        {location.hours}
      </p>
      <p className="mt-1 mb-0 text-sm text-ink-soft">
        Độ tuổi hỗ trợ: {location.ageLabel}
      </p>

      <ul className="mt-3 flex list-none flex-wrap gap-1.5 p-0">
        {location.services.slice(0, 3).map((service) => (
          <li
            key={service}
            className="rounded-full bg-background px-2.5 py-1 text-xs text-ink-soft"
          >
            {service}
          </li>
        ))}
        {location.services.length > 3 && (
          <li className="rounded-full bg-background px-2.5 py-1 text-xs text-ink-soft">
            +{location.services.length - 3}
          </li>
        )}
      </ul>

      <div
        className="mt-4 flex flex-wrap gap-2"
        onClick={(event) => event.stopPropagation()}
      >
        <Link
          to="/locations/$locationId"
          params={{ locationId: location.id }}
          className="btn btn-primary flex-1 basis-32 text-sm"
        >
          Xem chi tiết
        </Link>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary text-sm"
          aria-label={`Chỉ đường đến ${location.name}`}
        >
          <Navigation size={16} aria-hidden />
          Chỉ đường
        </a>
      </div>
    </article>
  )
}
