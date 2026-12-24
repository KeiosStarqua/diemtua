import { Link, useLocation } from '@tanstack/react-router'
import { HeartHandshake } from 'lucide-react'

export default function Footer() {
  const { pathname } = useLocation()
  if (pathname === '/') return null

  return (
    <footer className="mt-16 border-t border-line bg-surface px-4 pt-10 pb-[calc(5rem_+_env(safe-area-inset-bottom))] text-sm text-ink-soft md:pb-10">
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
          <h2 className="mb-2 text-sm font-semibold text-ink">Khám phá</h2>
          <ul className="m-0 list-none p-0">
            <li>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center underline underline-offset-2"
              >
                Bản đồ hỗ trợ
              </Link>
            </li>
            <li>
              <Link
                to="/knowledge"
                className="inline-flex min-h-11 items-center underline underline-offset-2"
              >
                Kiến thức về đa dạng thần kinh
              </Link>
            </li>
            <li>
              <Link
                to="/community"
                className="inline-flex min-h-11 items-center underline underline-offset-2"
              >
                Cộng đồng
              </Link>
            </li>
            <li>
              <Link
                to="/account"
                className="inline-flex min-h-11 items-center underline underline-offset-2"
              >
                Tài khoản phụ huynh
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink">Minh bạch &amp; an toàn</h2>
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
