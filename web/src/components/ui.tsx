import {
  ClipboardCheck,
  Clock,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react'
import type { ComponentType } from 'react'
import {
  CATEGORIES,
  VERIFICATION,
  type Category,
  type VerificationStatus,
} from '../lib/categories'

const CATEGORY_ICONS: Record<Category, ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  medical: Stethoscope,
  assessment: ClipboardCheck,
  special: GraduationCap,
}

export function CategoryIcon({
  category,
  size = 16,
}: {
  category: Category
  size?: number
}) {
  const Icon = CATEGORY_ICONS[category]
  return <Icon size={size} aria-hidden />
}

export function CategoryBadge({ category }: { category: Category }) {
  const config = CATEGORIES[category]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none"
      style={{
        color: config.color,
        backgroundColor: `${config.color}12`,
        borderColor: `${config.color}55`,
      }}
    >
      <CategoryIcon category={category} size={14} />
      {config.label}
    </span>
  )
}

export function VerificationBadge({
  status,
  showHelp = true,
}: {
  status: VerificationStatus
  showHelp?: boolean
}) {
  const config = VERIFICATION[status]
  const styles: Record<VerificationStatus, string> = {
    verified: 'border-success/30 bg-success/10 text-success',
    unverified: 'border-warning/30 bg-warning/10 text-warning',
    outdated: 'border-warning/30 bg-warning/10 text-warning',
  }
  const Icon = status === 'verified' ? ShieldCheck : status === 'outdated' ? Clock : ShieldAlert
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${styles[status]}`}
      title={showHelp ? config.description : undefined}
    >
      <Icon size={14} aria-hidden />
      {config.label}
    </span>
  )
}

const STAR_SIZES = [1, 2, 3, 4, 5] as const

export function Stars({
  value,
  size = 14,
  label,
}: {
  value: number
  size?: number
  label?: string
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={label ?? `${value.toFixed(1)} trên 5 sao`}
    >
      {STAR_SIZES.map((n) => (
        <Star
          key={n}
          size={size}
          aria-hidden
          className={n <= Math.round(value) ? 'fill-warning text-warning' : 'text-line'}
        />
      ))}
    </span>
  )
}

export function aggregateRating(reviews: { overall: number }[]): number | null {
  if (reviews.length === 0) return null
  return reviews.reduce((sum, review) => sum + review.overall, 0) / reviews.length
}
