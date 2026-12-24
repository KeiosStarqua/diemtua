import { useLocation, useNavigate } from '@tanstack/react-router'
import { HeartHandshake } from 'lucide-react'
import { SiteFooter } from './arc/blocks/site-footer/site-footer'

export default function Footer() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  if (pathname === '/') return null

  return (
    <div
      className="mt-16"
      onClickCapture={(event) => {
        const anchor = (event.target as HTMLElement).closest('a')
        if (!anchor) return
        const href = anchor.getAttribute('href')
        if (!href || !href.startsWith('/') || anchor.target) return
        event.preventDefault()
        event.stopPropagation()
        navigate({ to: href as never })
      }}
    >
      <SiteFooter
        brand={{
          name: 'Đồng Hành',
          href: '/',
          mark: <HeartHandshake size={22} aria-hidden className="text-primary" />,
        }}
        tagline="Đồng hành cùng cha mẹ, mở thêm cơ hội cho con. “Đã xác minh” chỉ xác nhận thông tin danh tính hoặc hoạt động theo tiêu chí công bố, không phải chứng nhận chất lượng điều trị. Đánh giá của phụ huynh không phải bằng chứng hiệu quả y khoa. Không nhập tên, ảnh hoặc hồ sơ y tế của trẻ."
        columns={[
          {
            title: 'Khám phá',
            links: [
              { label: 'Bản đồ hỗ trợ', href: '/' },
              { label: 'Kiến thức về đa dạng thần kinh', href: '/knowledge' },
              { label: 'Cộng đồng', href: '/community' },
            ],
          },
          {
            title: 'Tài khoản phụ huynh',
            links: [
              { label: 'Đăng nhập', href: '/account' },
              { label: 'Địa điểm đã lưu', href: '/account' },
              { label: 'Đánh giá của tôi', href: '/account' },
              { label: 'Đóng góp của tôi', href: '/account' },
            ],
          },
          {
            title: 'Cùng chung tay',
            links: [
              { label: 'Đề xuất địa điểm', href: '/community' },
              { label: 'Báo cáo thông tin sai', href: '/community' },
              { label: 'Chia sẻ trải nghiệm', href: '/' },
            ],
          },
        ]}
        legal={[
          { label: 'Thông tin mang tính tham khảo, không thay thế tư vấn chuyên môn', href: '/knowledge' },
        ]}
        newsletter={null}
        status={null}
      />
    </div>
  )
}
