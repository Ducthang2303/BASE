/**
 * Thanh tiêu đề kiểu app cho trang con trên điện thoại (ảnh thiết kế Giới thiệu mobile: "‹ Giới thiệu",
 * icon Tìm kiếm + Chuông). Chỉ hiện ≤ 860px; khi trang có thanh này, globals.css ẩn dải logo của header
 * và PageHero (body:has(.mobile-appbar)) nên tiêu đề không lặp. Máy tính không đổi gì.
 * Server Component, HTML thuần. Không chứa <h1>: h1 vẫn nằm trong PageHero (ẩn bằng CSS vẫn có cho SEO).
 *
 * @param title    Chữ lớn, vd "Giới thiệu".
 * @param subtitle Dòng nhỏ dưới tiêu đề (vd trang Cục: "Cổng thông tin doanh nghiệp").
 * @param backHref Nút ‹ quay về (mặc định trang chủ).
 */

import Link from 'next/link'
import { BellOutlined, LeftOutlined, SearchOutlined } from '@/shared/components/ui/icons'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { DEMO_DN_LOGIN, DEMO_NOTIFICATION_COUNT } from '@/core/services/current-user'

type Props = { title: string; subtitle?: string; backHref?: string }

export function MobileAppBar({ title, subtitle, backHref = '/' }: Props) {
  return (
    <div className="mobile-appbar">
      <Link href={backHref} className="mobile-appbar-btn" aria-label="Quay lại">
        <LeftOutlined />
      </Link>
      <div className="mobile-appbar-title">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </div>
      <Link href="/tim-kiem" className="mobile-appbar-btn" aria-label="Tìm kiếm">
        <SearchOutlined />
      </Link>
      {/* ponytail: chưa có thông báo/đăng nhập thật, chuông dẫn tới trang đăng nhập. */}
      <Link href={LOGIN_PATH} className="mobile-appbar-btn" aria-label="Thông báo (cần đăng nhập)">
        <BellOutlined />
        {DEMO_DN_LOGIN && DEMO_NOTIFICATION_COUNT > 0 && <span className="notif-badge">{DEMO_NOTIFICATION_COUNT}</span>}
      </Link>
    </div>
  )
}
