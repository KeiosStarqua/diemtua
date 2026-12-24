import { Link } from '@tanstack/react-router'
import {
  Bookmark,
  BookOpen,
  HeartHandshake,
  Map,
  UserRound,
  Users,
} from 'lucide-react'
import { useApp } from '../lib/store'

const NAV = [
  { to: '/', label: 'Bản đồ', icon: Map },
  { to: '/knowledge', label: 'Kiến thức', icon: BookOpen },
  { to: '/community', label: 'Cộng đồng', icon: Users },
  { to: '/account', label: 'Tài khoản', icon: UserRound },
] as const

export default function Header() {
  const { user, savedIds } = useApp()

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-ink no-underline"
            aria-label="Đồng Hành — về trang bản đồ"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-white">
              <HeartHandshake size={20} aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold text-ink">Đồng Hành</span>
              <span className="hidden text-[11px] font-medium text-ink-soft sm:block">
                Bản đồ hỗ trợ trẻ có nhu cầu đặc biệt
              </span>
            </span>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="ml-4 hidden items-center gap-1 md:flex"
          >
            {NAV.slice(0, 3).map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex min-h-11 items-center gap-2 rounded-btn px-3 text-sm font-medium text-ink-soft no-underline hover:bg-primary-soft hover:text-ink"
                  activeProps={{ className: 'bg-primary-soft text-primary-hover font-semibold' }}
                  activeOptions={{ exact: item.to === '/' }}
                >
                  <Icon size={18} aria-hidden />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/account"
              className="hidden min-h-11 items-center gap-2 rounded-btn px-3 text-sm font-medium text-ink-soft no-underline hover:bg-primary-soft hover:text-ink sm:flex"
              aria-label={`Địa điểm đã lưu (${savedIds.length})`}
            >
              <Bookmark size={18} aria-hidden />
              <span>Đã lưu</span>
              {savedIds.length > 0 && (
                <span className="rounded-full bg-primary-soft px-1.5 text-xs font-semibold text-primary-hover">
                  {savedIds.length}
                </span>
              )}
            </Link>
            <Link
              to="/account"
              className="btn btn-primary px-3 text-sm"
              activeProps={{ className: 'bg-primary-hover' }}
            >
              <UserRound size={18} aria-hidden />
              <span className="max-w-32 truncate">
                {user ? user.name : 'Đăng nhập'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label="Điều hướng di động"
        className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-soft no-underline"
              activeProps={{ className: 'text-primary font-semibold' }}
              activeOptions={{ exact: item.to === '/' }}
            >
              <Icon size={20} aria-hidden />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
