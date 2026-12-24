import { Link, useLocation } from '@tanstack/react-router'
import { HeartHandshake } from 'lucide-react'

export default function Footer() {
  const { pathname } = useLocation()
  if (pathname === '/') return null

  return (
    <footer className="mt-16 border-t border-line bg-surface px-4 pt-10 pb-20 text-sm text-ink-soft md:pb-10">
      <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-3">
        <div>
          <p className="mb-2 flex items-center gap-2 text-base font-bold text-ink">
            <HeartHandshake size={20} aria-hidden className="text-primary" />
            Đồng Hành
          </p>
          <p className="m-0 max-w-sm leading-relaxed">
            Đồng hành cùng cha mẹ, mở thêm cơ hội cho con. Nền tảng tìm kiếm,
            định hướng và kết nối phụ huynh với các đơn vị hỗ trợ trẻ.
          </p>
        </div>
        <div>
          <p className="mb-2 font-semibold text-ink">Khám phá</p>
          <ul className="m-0 list-none space-y-1.5 p-0">
            <li>
              <Link to="/">Bản đồ hỗ trợ</Link>
            </li>
            <li>
              <Link to="/knowledge">Kiến thức về đa dạng thần kinh</Link>
            </li>
            <li>
              <Link to="/community">Cộng đồng</Link>
            </li>
            <li>
              <Link to="/account">Tài khoản phụ huynh</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-2 font-semibold text-ink">Minh bạch &amp; an toàn</p>
          <p className="m-0 leading-relaxed">
            “Đã xác minh” chỉ xác nhận thông tin danh tính hoặc hoạt động theo
            tiêu chí công bố, không phải chứng nhận chất lượng điều trị. Đánh
            giá của phụ huynh không phải bằng chứng hiệu quả y khoa.
          </p>
          <p className="mt-3 text-xs">
            Bản demo dùng dữ liệu minh họa. Không nhập tên, ảnh hoặc hồ sơ y tế
            của trẻ.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-[1200px] border-t border-line pt-4 text-xs">
        © {new Date().getFullYear()} Đồng Hành · Thông tin mang tính tham khảo,
        không thay thế tư vấn chuyên môn.
      </div>
    </footer>
  )
}
