/**
 * Trang "/van-ban-phap-luat": danh sách Văn bản pháp luật (ảnh thiết kế "APED_VanBanPhapLuat" web,
 * "Văn bản pháp luật - mobile"). Dải đầu (h1 + mô tả + biểu đồ cột trang trí) → LegalDocList (lọc, sắp xếp,
 * Kết xuất, In danh sách, lưới thẻ, phân trang). Điện thoại: MobileAppBar "‹ Văn bản pháp luật" + vẫn giữ dải đầu
 * (keep-hero, như trang Sự kiện). Lối vào: footer, ô dịch vụ trang chủ, trang Giới thiệu. Dữ liệu: core/services/legal-docs.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getLegalDocs, LEGAL_DOCS_PATH } from '@/core/services/legal-docs'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { LegalDocList } from '@/features/van-ban-phap-luat/LegalDocList'
import { HeroBars } from '@/features/van-ban-phap-luat/HeroBars'

const DESCRIPTION =
  'Tra cứu, tìm kiếm các văn bản quy phạm pháp luật, văn bản hướng dẫn, văn bản chỉ đạo điều hành liên quan đến phát triển doanh nghiệp.'

export const metadata = buildMetadata({ title: 'Văn bản pháp luật', description: DESCRIPTION, path: LEGAL_DOCS_PATH })

// Chiều cao (%) các cột biểu đồ trang trí, theo ảnh thiết kế danh sách.
const BARS = [100, 62, 85, 46, 57, 31]

export default async function LegalDocsPage() {
  const docs = await getLegalDocs()
  return (
    <div className="page-full keep-hero vb-page">
      <MobileAppBar title="Văn bản pháp luật" backHref="/" />
      <PageHero
        title="Văn bản pháp luật"
        description={DESCRIPTION}
        // Ảnh thiết kế không có breadcrumb ở dải đầu: ẩn khỏi mắt nhìn, giữ JSON-LD BreadcrumbList.
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Văn bản pháp luật', path: LEGAL_DOCS_PATH },
        ]}
        aside={<HeroBars bars={BARS} />}
      />
      <LegalDocList docs={docs} />
    </div>
  )
}
