/**
 * Trang 404: hiển thị khi notFound() được gọi hoặc URL không khớp route nào.
 * Có noIndex để Google không index trang lỗi; gợi ý các link trong menu chính.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'

export const metadata = buildMetadata({ title: 'Không tìm thấy trang', noIndex: true })

export default function NotFound() {
  return (
    <>
      <h1>Không tìm thấy trang</h1>
      <p>Trang bạn tìm không tồn tại hoặc đã được di chuyển. Thử các trang sau:</p>
      <ul>
        {siteConfig.nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </>
  )
}
