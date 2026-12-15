/**
 * Nội dung trang chi tiết ấn phẩm của nhà cung cấp (Figma web + điện thoại): thẻ ấn phẩm bên trái (tiêu đề, thông tin,
 * nút tải/xem, mô tả + ảnh bìa), cột phải "Cùng nhà cung cấp" và "Cùng lĩnh vực".
 * Dùng cho 3 loại trang chi tiết: ấn phẩm của nhà cung cấp, báo cáo ngành, báo cáo thị trường (khác nhau ở dữ liệu và
 * hai đường dẫn "Xem tất cả").
 * Server Component, HTML thuần; chỉ hai nút nằm ở PublicationActions (client).
 * Điện thoại: ảnh bìa xuống dưới mô tả, mỗi khối liên quan chỉ hiện 3 mục (CSS, tiền tố .pd-).
 */

import Link from 'next/link'
import {
  ClockCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  TrophyOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from '@/shared/components/ui/icons'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { PublicationActions } from '@/features/market-info/PublicationActions'
import type { PublicationDetail as Data, PublicationRef } from '@/core/types/market-info'

/** "Xem tất cả →" (web) / "Tất cả →" (điện thoại), trỏ về danh sách tương ứng. */
const more = (href: string) => (
  <Link href={href} className="section-card-more">
    <span className="pd-web">Xem tất cả</span>
    <span className="pd-mobile">Tất cả</span> →
  </Link>
)

function Related({ items }: { items: PublicationRef[] }) {
  return (
    <ul className="pd-related">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} title={item.title}>
            {item.title}
          </Link>
          <p>
            <span>
              <ClockCircleOutlined aria-hidden /> {item.date}
            </span>
            <span>
              <UserOutlined aria-hidden /> {item.org}
            </span>
          </p>
        </li>
      ))}
    </ul>
  )
}

/**
 * @param data         Nội dung trang.
 * @param supplierHref "Xem tất cả" của khối Cùng nhà cung cấp (trang nhà cung cấp hoặc danh sách báo cáo).
 * @param fieldHref    "Xem tất cả" của khối Cùng lĩnh vực.
 */
export function PublicationDetail({ data, supplierHref, fieldHref }: { data: Data; supplierHref: string; fieldHref: string }) {
  return (
    <div className="container pd-body">
      <article className="section-card pd-main">
        <div className="section-card-body">
          <h2 className="pd-title">
            <TrophyOutlined aria-hidden /> {data.title}
          </h2>
          <p className="pd-meta">
            <span>
              <ClockCircleOutlined aria-hidden /> {data.date}
            </span>
            <span>
              <UserOutlined aria-hidden /> {data.supplier.name}
            </span>
            <span>
              <UnorderedListOutlined aria-hidden /> {data.category}
            </span>
          </p>
          <PublicationActions size={data.size} />
          <p className="pd-stats">
            <span>
              <EyeOutlined aria-hidden /> {data.views} lượt xem
            </span>
            <span>
              <DownloadOutlined aria-hidden /> {data.downloads} lượt tải
            </span>
          </p>

          <h3 className="pd-desc-title">
            <UnorderedListOutlined aria-hidden /> Mô tả
          </h3>
          <div className="pd-desc">
            <div>
              {data.description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className={`pd-cover is-${data.tone}`} aria-hidden>
              <FileOutlined />
              <b>{data.coverLabel}</b>
            </div>
          </div>
        </div>
      </article>

      <aside className="pd-side">
        <SectionCard title="Cùng nhà cung cấp" className="pd-card" extra={more(supplierHref)}>
          <Related items={data.sameSupplier} />
        </SectionCard>
        <SectionCard title="Cùng lĩnh vực" className="pd-card" extra={more(fieldHref)}>
          <Related items={data.sameField} />
        </SectionCard>
      </aside>
    </div>
  )
}
