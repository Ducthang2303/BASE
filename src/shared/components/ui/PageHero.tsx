/**
 * Dải đầu trang con (Figma "Giới thiệu": nền xanh nhạt tràn viền, breadcrumb, tiêu đề, dòng mô tả).
 * Chứa thẻ <h1> duy nhất của trang + Breadcrumb có JSON-LD (shared/components/seo/Breadcrumb).
 * Trang dùng PageHero bọc nội dung trong <div className="page-full"> để dải nền tràn viền
 * (globals.css bỏ khung container của <main> khi gặp .page-full, giống trang chủ).
 *
 * @param title       Nội dung <h1>.
 * @param description Dòng mô tả dưới tiêu đề (không bắt buộc).
 * @param breadcrumb  Đường dẫn, phần tử cuối là trang hiện tại.
 * @param actions     Nút bên phải tiêu đề (vd "In danh sách", "Kết xuất Excel" ở danh sách sự kiện DN).
 * @param titleAs     'p' khi <h1> của trang nằm chỗ khác (chi tiết sự kiện: h1 là tên sự kiện, dải đầu chỉ ghi "Chi tiết sự kiện").
 * @param hideBreadcrumb Ẩn breadcrumb khỏi mắt nhìn (Figma trang Sự kiện không có) nhưng vẫn giữ cho trình đọc màn hình + JSON-LD.
 * @param aside       Hình trang trí góc phải (aria-hidden), vd biểu đồ cột của trang Sự kiện; ẩn trên khổ hẹp nếu chật.
 * @example
 *   <PageHero title="Giới thiệu" breadcrumb={[{ name: 'Trang chủ', path: '/' }, { name: 'Giới thiệu', path: '/gioi-thieu' }]} />
 */

import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'
import type { BreadcrumbItem } from '@/core/utils/helpers/seo-schema'

export type PageHeroProps = {
  title: string
  description?: string
  breadcrumb: BreadcrumbItem[]
  aside?: React.ReactNode
  actions?: React.ReactNode
  titleAs?: 'h1' | 'p'
  hideBreadcrumb?: boolean
}

export function PageHero({
  title,
  description,
  breadcrumb,
  aside,
  actions,
  titleAs: Title = 'h1',
  hideBreadcrumb,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className={`container${actions ? ' page-hero-row' : ''}`}>
        <div>
          {hideBreadcrumb ? (
            <div className="visually-hidden">
              <Breadcrumb items={breadcrumb} />
            </div>
          ) : (
            <Breadcrumb items={breadcrumb} />
          )}
          <Title className="page-hero-title">{title}</Title>
          {description && <p className="page-hero-desc">{description}</p>}
        </div>
        {actions}
      </div>
      {/* Thêm cho trang Sự kiện (Figma có biểu đồ cột trang trí ở góc phải dải đầu trang). */}
      {aside && (
        <div className="page-hero-aside" aria-hidden="true">
          {aside}
        </div>
      )}
    </section>
  )
}
