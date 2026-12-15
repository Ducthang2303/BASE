/**
 * Khung khối nội dung (Figma "Nền khối nội dung" / section trang chủ): viền xanh nhạt, đầu khối nền
 * gradient, vạch đỏ + tiêu đề in hoa, link "Xem tất cả →" bên phải.
 * HTML thuần, không dùng antd → gọi thẳng được từ Server Component (trang chủ, trang danh mục...).
 *
 * @param title    Tiêu đề khối (render <h2>; trang vẫn chỉ có 1 <h1>). Nhận ReactNode để web/điện thoại ghi khác nhau (chi tiết nhà cung cấp).
 * @param moreHref Có thì hiện link "Xem tất cả →".
 * @param moreLabel Chữ của link (mặc định "Xem tất cả"); Figma có biến thể "Xem đầy đủ", "Gửi liên hệ".
 * @param className Class thêm cho khung ngoài (vd CSS order trên điện thoại, biến thể khối trang quản lý sự kiện).
 * @param bodyClassName Class thêm cho phần thân (vd lưới ô dịch vụ).
 * @param extra    Nội dung bên phải tiêu đề thay cho "Xem tất cả" (nút, số liệu tóm tắt).
 * @example
 *   <SectionCard title="Tin tức" moreHref="/tin-tuc">...</SectionCard>
 */

import Link from 'next/link'

export type SectionCardProps = {
  title: React.ReactNode
  moreHref?: string
  moreLabel?: string
  className?: string
  bodyClassName?: string
  extra?: React.ReactNode
  children: React.ReactNode
}

export function SectionCard({
  title,
  moreHref,
  moreLabel = 'Xem tất cả',
  className,
  bodyClassName,
  extra,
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
        {extra}
      </div>
      <div className={`section-card-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>
    </section>
  )
}
