import { Link, useLocation } from '@tanstack/react-router'
import {
  Bookmark,
  BookOpen,
  HeartHandshake,
  Map,
  UserRound,
  Users,
} from 'lucide-react'
import { cn } from 'cn'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useApp } from '../lib/store'

const NAV = [
  { to: '/', label: 'Bản đồ', icon: Map },
  { to: '/knowledge', label: 'Kiến thức về đa dạng thần kinh', shortLabel: 'Kiến thức', icon: BookOpen },
  { to: '/community', label: 'Cộng đồng', icon: Users },
  { to: '/account', label: 'Tài khoản', icon: UserRound },
] as const

export default function Header() {
  const { user, savedIds } = useApp()
  const { pathname } = useLocation()

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)

  return (
    <>
      <header className="sticky top-0 z-40 h-[var(--layout-nav-height)] border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-btn text-ink no-underline"
            aria-label="Đồng Hành — về trang bản đồ"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-white">
              <HeartHandshake size={20} aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold text-ink">Đồng Hành</span>
              <span className="hidden text-xs font-medium text-ink-soft lg:block">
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
              const active = isActive(item.to)
              return (
                <Button
                  key={item.to}
                  asChild
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'min-h-11 shrink-0 gap-2 px-3 font-medium',
                    active
                      ? 'bg-primary-soft font-semibold text-primary-hover'
                      : 'text-ink-soft hover:text-ink',
                  )}
                >
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className="no-underline"
                  >
                    <Icon size={18} className="size-[18px]" aria-hidden />
                    {'shortLabel' in item ? (
                      <>
                        <span className="lg:hidden">{item.shortLabel}</span>
                        <span className="hidden lg:inline">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </Link>
                </Button>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden min-h-11 shrink-0 gap-2 px-3 font-medium text-ink-soft hover:text-ink lg:inline-flex"
            >
              <Link
                to="/account"
                className="no-underline"
                aria-label={`Địa điểm đã lưu (${savedIds.length})`}
              >
                <Bookmark size={18} className="size-[18px]" aria-hidden />
                <span>Đã lưu</span>
                {savedIds.length > 0 && (
                  <Badge variant="secondary" className="px-1.5 py-0 text-xs">
                    {savedIds.length}
                  </Badge>
                )}
              </Link>
            </Button>
            <Button asChild className="px-3 text-sm">
              <Link
                to="/account"
                className="no-underline"
                aria-label={
                  user ? `Tài khoản: ${user.name}` : 'Đăng nhập vào tài khoản'
                }
              >
                <UserRound size={18} className="size-[18px]" aria-hidden />
                <span className="max-w-32 truncate">
                  {user ? user.name : 'Đăng nhập'}
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Điều hướng di động"
        className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(3.5rem_+_env(safe-area-inset-bottom))] grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map((item) => {
          const Icon = item.icon
          const active = isActive(item.to)
          return (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              className={cn(
                'h-full min-h-14 w-full flex-col gap-0.5 rounded-none px-0 text-xs font-medium hover:bg-primary-soft focus-visible:ring-inset',
                active ? 'font-semibold text-primary' : 'text-ink-soft hover:text-ink',
              )}
            >
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className="no-underline"
              >
                <Icon size={20} className="size-5" aria-hidden />
                {'shortLabel' in item ? item.shortLabel : item.label}
              </Link>
            </Button>
          )
        })}
      </nav>
    </>
  )
}
