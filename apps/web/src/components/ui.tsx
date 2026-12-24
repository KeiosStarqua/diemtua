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
} from '@diemtua/core/lib/categories'
import { Badge } from './ui/badge'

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

const CATEGORY_TEXT_CLASS: Record<Category, string> = {
  medical: 'text-medical-strong',
  assessment: 'text-assessment-strong',
  special: 'text-special-strong',
}

export function CategoryBadge({ category }: { category: Category }) {
  const config = CATEGORIES[category]
  return (
    <Badge
      variant="outline"
      className={`gap-1.5 font-semibold ${CATEGORY_TEXT_CLASS[category]}`}
      style={{
        // Strong hue keeps ≥5:1 text contrast on the 7% tint over any shell surface.
        backgroundColor: `${config.color}12`,
        borderColor: `${config.color}55`,
      }}
    >
      <CategoryIcon category={category} size={14} />
      {config.label}
    </Badge>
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
    verified: 'border-success/30 bg-success/10 text-success-strong',
    unverified: 'border-warning/30 bg-warning/10 text-warning-strong',
    outdated: 'border-warning/30 bg-warning/10 text-warning-strong',
  }
  const Icon = status === 'verified' ? ShieldCheck : status === 'outdated' ? Clock : ShieldAlert
  return (
    <Badge
      variant="outline"
      className={`gap-1.5 ${styles[status]}`}
      title={showHelp ? config.description : undefined}
    >
      <Icon size={14} aria-hidden />
      {config.label}
    </Badge>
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
