/**
 * Trang chủ "/". Nhóm (marketing) chỉ để gom route, không xuất hiện trên URL.
 * Mẫu trang tĩnh chuẩn SEO: buildMetadata, 1 thẻ <h1>, ảnh dùng next/image có alt/width/height.
 */

import Image from 'next/image'
import { siteConfig } from '@/core/constants/site'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { Button } from '@/shared/components/ui/antd'

export const metadata = buildMetadata({ path: '/' })

export default function HomePage() {
  return (
    <>
      <h1>{siteConfig.name}</h1>
      <p>{siteConfig.description}</p>
      <ul>
        <li>Server Component mặc định: nội dung có sẵn trong HTML.</li>
        <li>Metadata, canonical, Open Graph qua một helper duy nhất.</li>
        <li>JSON-LD, sitemap.xml, robots.txt sẵn sàng.</li>
      </ul>
      <p>
        <Button type="primary" href="/blog">
          Đọc blog
        </Button>
      </p>
      <Image
        src={siteConfig.ogImage}
        alt={`Ảnh giới thiệu ${siteConfig.name}`}
        width={1200}
        height={630}
        priority
      />
    </>
  )
}
