import {
  HeadContent,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import Footer from '../components/Footer'
import Header from '../components/Header'
import ToastStack, { ToastStackProvider } from '../components/arc/toast-stack/toast-stack'
import { ArcProvider } from '../components/arc/lib/arc-provider'
import { ArcRouterLink } from '../lib/arc-router-link'
import { AppProvider } from '../lib/store'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      {
        title: 'Đồng Hành — Bản đồ hỗ trợ trẻ có nhu cầu đặc biệt',
      },
      {
        name: 'description',
        content:
          'Tìm kiếm, định hướng và kết nối phụ huynh với các đơn vị y khoa, lượng giá và giáo dục đặc biệt cho trẻ ADHD và trẻ có nhu cầu đặc biệt.',
      },
    ],
    links: [
      {
        rel: 'icon',
        href: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2248%22%20fill%3D%22%23176B60%22%2F%3E%3Cpath%20d%3D%22M19%2014c1.49-1.46%203-3.21%203-5.5A5.5%205.5%200%200%200%2016.5%203c-1.76%200-3%20.5-4.5%202-1.5-1.5-2.74-2-4.5-2A5.5%205.5%200%200%200%202%208.5c0%202.3%201.5%204.05%203%205.5l7%207Z%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20transform%3D%22translate(50%2050)%20scale(2.8)%20translate(-12%20-12)%22%2F%3E%3C%2Fsvg%3E',
      },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        <ToastStackProvider>
          <ArcProvider link={ArcRouterLink}>
            <AppProvider>
              <a
                href="#noi-dung"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-btn focus:bg-surface focus:px-4 focus:text-sm focus:shadow"
              >
                Bỏ qua điều hướng
              </a>
              <Header />
              <div
                id="noi-dung"
                tabIndex={-1}
                className="min-h-[calc(100dvh_-_var(--layout-nav-height))] outline-none"
              >
                {children}
              </div>
              <Footer />
              <ToastStack label="Thông báo" className="app-toast-stack" />
            </AppProvider>
          </ArcProvider>
        </ToastStackProvider>
        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
