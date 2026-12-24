import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import {
  Bookmark,
  BookOpen,
  HeartHandshake,
  Map,
  Search,
  UserRound,
  Users,
} from 'lucide-react'
import { cn } from 'cn'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useApp } from '../lib/store'
import { authClient } from '@diemtua/core/auth-client'
import { CATEGORIES } from '@diemtua/core/lib/categories'
import { CommandPalette, type CommandItem } from './arc/command-palette/command-palette'
import { Dialog, DialogContent } from './arc/dialog/dialog'
import { Kbd } from './arc/kbd/kbd'
import { UserMenu } from './arc/user-menu/user-menu'
import { AnnouncementBar } from './arc/announcement-bar/announcement-bar'

const NAV = [
  { to: '/', label: 'Bản đồ', icon: Map },
  { to: '/knowledge', label: 'Kiến thức về đa dạng thần kinh', shortLabel: 'Kiến thức', icon: BookOpen },
  { to: '/community', label: 'Cộng đồng', icon: Users },
  { to: '/account', label: 'Tài khoản', icon: UserRound },
] as const

export default function Header() {
  const { user, savedIds, refresh, articles, locations } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const paletteItems = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      { id: 'page-home', label: 'Bản đồ hỗ trợ', group: 'Trang', icon: <Map size={16} />, keywords: ['map', 'bản đồ', 'cơ sở'] },
      { id: 'page-knowledge', label: 'Kiến thức về đa dạng thần kinh', group: 'Trang', icon: <BookOpen size={16} />, keywords: ['knowledge', 'bài viết', 'adhd'] },
      { id: 'page-community', label: 'Cộng đồng', group: 'Trang', icon: <Users size={16} />, keywords: ['community', 'đóng góp', 'báo cáo'] },
      { id: 'page-account', label: 'Tài khoản phụ huynh', group: 'Trang', icon: <UserRound size={16} />, keywords: ['account', 'đăng nhập', 'đã lưu'] },
    ]
    const locationItems: CommandItem[] = locations.map((location) => ({
      id: `location-${location.id}`,
      label: location.name,
      description: `${location.address} · ${location.categories.map((category) => CATEGORIES[category].label).join(', ')}`,
      group: 'Cơ sở hỗ trợ',
      icon: <Map size={16} />,
      keywords: [location.address, ...location.categories.map((category) => CATEGORIES[category].label)],
    }))
    const articleItems: CommandItem[] = articles.map((article) => ({
      id: `article-${article.slug}`,
      label: article.title,
      description: article.category,
      group: 'Bài viết',
      icon: <BookOpen size={16} />,
      keywords: [article.summary, article.category],
    }))
    return [...pages, ...locationItems, ...articleItems]
  }, [articles, locations])

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await authClient.signOut()
      await refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <>
      {pathname !== '/' && (
        <AnnouncementBar
          id="trust-reminder"
          messages={[
            {
              id: 'trust',
              message: 'Thông tin trên Đồng Hành mang tính tham khảo. Hãy kiểm tra trực tiếp với cơ sở trước khi sử dụng dịch vụ.',
              action: {
                label: 'Báo thông tin sai',
                onClick: () => navigate({ to: '/community' }),
              },
            },
          ]}
          autoPlay={false}
          dismissible
          label="Thông báo"
        />
      )}
      <header className="sticky top-0 z-40 h-[var(--layout-nav-height)] border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-4 sm:gap-4 sm:px-6">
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
              <span className="hidden text-xs font-medium text-ink-soft xl:block">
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
                        <span className="xl:hidden">{item.shortLabel}</span>
                        <span className="hidden xl:inline">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </Link>
                </Button>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="min-h-11 shrink-0 gap-2 px-2.5 font-medium text-ink-soft hover:text-ink sm:px-3"
              aria-label="Tìm kiếm nhanh (Ctrl hoặc ⌘ + K)"
              onClick={() => setPaletteOpen(true)}
            >
              <Search size={18} className="size-[18px]" aria-hidden />
              <span className="hidden xl:inline">Tìm kiếm</span>
              <span className="hidden xl:inline-flex">
                <Kbd keys="mod+k" size="sm" />
              </span>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden min-h-11 shrink-0 gap-2 px-3 font-medium text-ink-soft hover:text-ink xl:inline-flex"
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
            {user ? (
              <UserMenu
                user={{
                  name: user.name,
                  email: user.email || (user.username ? `@${user.username}` : ''),
                }}
                showTheme={false}
                showName={false}
                align="end"
                items={[
                  {
                    label: 'Tài khoản',
                    icon: <UserRound size={16} />,
                    onSelect: () => navigate({ to: '/account' }),
                  },
                  {
                    label: 'Địa điểm đã lưu',
                    icon: <Bookmark size={16} />,
                    keys: ['g', 'l'],
                    onSelect: () => navigate({ to: '/account' }),
                  },
                ]}
                onSignOut={handleSignOut}
              />
            ) : (
              <Button asChild className="px-3 text-sm">
                <Link
                  to="/account"
                  className="no-underline"
                  aria-label="Đăng nhập vào tài khoản"
                >
                  <UserRound size={18} className="size-[18px]" aria-hidden />
                  <span className="max-w-32 truncate">Đăng nhập</span>
                </Link>
              </Button>
            )}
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

      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <DialogContent
          title="Tìm kiếm nhanh"
          description="Tìm cơ sở hỗ trợ, bài viết hoặc chuyển trang."
          style={{ width: 'min(42rem, calc(100vw - 2rem))' }}
        >
          <CommandPalette
            items={paletteItems}
            label="Tìm kiếm nhanh"
            placeholder="Tìm tên cơ sở, địa chỉ, bài viết…"
            autoFocus
            onClose={() => setPaletteOpen(false)}
            onSelect={(item) => {
              setPaletteOpen(false)
              if (item.id.startsWith('location-')) {
                navigate({
                  to: '/locations/$locationId',
                  params: { locationId: item.id.replace('location-', '') },
                })
              } else if (item.id.startsWith('article-')) {
                navigate({
                  to: '/knowledge/$slug',
                  params: { slug: item.id.replace('article-', '') },
                })
              } else if (item.id === 'page-home') {
                navigate({ to: '/' })
              } else if (item.id === 'page-knowledge') {
                navigate({ to: '/knowledge' })
              } else if (item.id === 'page-community') {
                navigate({ to: '/community' })
              } else {
                navigate({ to: '/account' })
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
