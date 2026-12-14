/**
 * Khung khối nội dung (Figma "Nền khối nội dung" / section trang chủ): viền xanh nhạt, đầu khối nền
 * gradient, vạch đỏ + tiêu đề in hoa, link "Xem tất cả →" bên phải.
 * HTML thuần, không dùng antd → gọi thẳng được từ Server Component (trang chủ, trang danh mục...).
 *
 * @param title    Tiêu đề khối (render <h2>; trang vẫn chỉ có 1 <h1>).
 * @param moreHref Có thì hiện link "Xem tất cả →".
 * @param moreLabel Chữ của link (mặc định "Xem tất cả"); Figma có biến thể "Xem đầy đủ", "Gửi liên hệ".
 * @param className Class thêm cho khung ngoài (vd đổi thứ tự khối trên điện thoại bằng CSS order).
 * @param bodyClassName Class thêm cho phần thân (vd lưới ô dịch vụ).
 * @example
 *   <SectionCard title="Tin tức" moreHref="/blog">...</SectionCard>
 */

import Link from 'next/link'

export type SectionCardProps = {
  title: string
  moreHref?: string
  moreLabel?: string
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}

export function SectionCard({
  title,
  moreHref,
  moreLabel = 'Xem tất cả',
  className,
  bodyClassName,
  children,
}: SectionCardProps) {
  return (
    <section className={`section-card${className ? ` ${className}` : ''}`}>
      <div className="section-card-head">
        <h2 className="section-card-title">{title}</h2>
        {moreHref && (
          <Link href={moreHref} className="section-card-more">
            {moreLabel} →
          </Link>
        )}
      </div>
      <div className={`section-card-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>
    </section>
  )
}
