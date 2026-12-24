import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Category, VerificationStatus } from './categories'
import type { Review, ReviewMetrics } from '../data/locations'

export type UserRole = 'parent' | 'admin'
export type User = { name: string; role: UserRole }

export type StoredReview = Review & { status: 'pending' | 'published' }

export type Contribution = {
  id: string
  name: string
  categories: Category[]
  address: string
  lat: number | null
  lng: number | null
  phone: string
  services: string
  source: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  submittedBy: string
}

export type Report = {
  id: string
  locationId: string
  locationName: string
  reason: string
  details: string
  submittedAt: string
}

type PersistedState = {
  user: User | null
  savedIds: string[]
  reviews: StoredReview[]
  contributions: Contribution[]
  reports: Report[]
  verificationOverrides: Record<string, VerificationStatus>
}

type Store = PersistedState & {
  login: (name: string, role: UserRole) => void
  logout: () => void
  toggleSaved: (id: string) => void
  addReview: (input: {
    locationId: string
    overall: number
    metrics: ReviewMetrics
    text: string
    anonymous: boolean
  }) => void
  addContribution: (
    input: Omit<Contribution, 'id' | 'status' | 'submittedAt' | 'submittedBy'>,
  ) => void
  addReport: (input: Omit<Report, 'id' | 'submittedAt'>) => void
  moderateContribution: (id: string, status: Contribution['status']) => void
  setVerification: (locationId: string, status: VerificationStatus) => void
}

const PREFIX = 'donghanh:'
const KEYS = {
  user: `${PREFIX}user`,
  saved: `${PREFIX}saved`,
  reviews: `${PREFIX}reviews`,
  contributions: `${PREFIX}contributions`,
  reports: `${PREFIX}reports`,
  verifications: `${PREFIX}verifications`,
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage có thể bị chặn; ứng dụng vẫn dùng được trong phiên.
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

const StoreContext = createContext<Store | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>({
    user: null,
    savedIds: [],
    reviews: [],
    contributions: [],
    reports: [],
    verificationOverrides: {},
  })
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setState({
      user: read<User | null>(KEYS.user, null),
      savedIds: read<string[]>(KEYS.saved, []),
      reviews: read<StoredReview[]>(KEYS.reviews, []),
      contributions: read<Contribution[]>(KEYS.contributions, []),
      reports: read<Report[]>(KEYS.reports, []),
      verificationOverrides: read<Record<string, VerificationStatus>>(KEYS.verifications, {}),
    })
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    write(KEYS.user, state.user)
    write(KEYS.saved, state.savedIds)
    write(KEYS.reviews, state.reviews)
    write(KEYS.contributions, state.contributions)
    write(KEYS.reports, state.reports)
    write(KEYS.verifications, state.verificationOverrides)
  }, [hydrated, state])

  const store = useMemo<Store>(
    () => ({
      ...state,
      login: (name, role) => {
        setState((prev) => ({ ...prev, user: { name: name.trim(), role } }))
      },
      logout: () => setState((prev) => ({ ...prev, user: null })),
      toggleSaved: (id) => {
        setState((prev) => ({
          ...prev,
          savedIds: prev.savedIds.includes(id)
            ? prev.savedIds.filter((item) => item !== id)
            : [...prev.savedIds, id],
        }))
      },
      addReview: (input) => {
        setState((prev) => {
          if (!prev.user) return prev
          const review: StoredReview = {
            id: makeId('review'),
            locationId: input.locationId,
            author: input.anonymous ? 'Phụ huynh ẩn danh' : prev.user.name,
            anonymous: input.anonymous,
            date: new Date().toISOString().slice(0, 10),
            overall: input.overall,
            metrics: input.metrics,
            text: input.text.trim(),
            status: 'pending',
          }
          return { ...prev, reviews: [review, ...prev.reviews] }
        })
      },
      addContribution: (input) => {
        setState((prev) => {
          if (!prev.user) return prev
          const contribution: Contribution = {
            ...input,
            id: makeId('contribution'),
            status: 'pending',
            submittedAt: new Date().toISOString().slice(0, 10),
            submittedBy: prev.user.name,
          }
          return { ...prev, contributions: [contribution, ...prev.contributions] }
        })
      },
      addReport: (input) => {
        const report: Report = {
          ...input,
          id: makeId('report'),
          submittedAt: new Date().toISOString().slice(0, 10),
        }
        setState((prev) => ({ ...prev, reports: [report, ...prev.reports] }))
      },
      moderateContribution: (id, status) => {
        setState((prev) => ({
          ...prev,
          contributions: prev.contributions.map((item) =>
            item.id === id ? { ...item, status } : item,
          ),
        }))
      },
      setVerification: (locationId, status) => {
        setState((prev) => ({
          ...prev,
          verificationOverrides: { ...prev.verificationOverrides, [locationId]: status },
        }))
      },
    }),
    [state],
  )

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useApp(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useApp phải được dùng bên trong AppProvider')
  }
  return ctx
}
