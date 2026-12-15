/**
 * Trang "/ho-tro-doanh-nghiep/chuong-trinh-ho-tro": Chương trình hỗ trợ DNNVV
 * (ảnh thiết kế "Chương trình hỗ trợ DNNVV" web, "Chương trình hỗ trợ - Mobile").
 * Dải đầu (h1 + mô tả + biểu đồ cột trang trí trên máy tính) → ProgramBoard (2 cột Trung ương / Địa phương).
 * Điện thoại: MobileAppBar "‹ Chương trình hỗ trợ DNNVV" + vẫn giữ dải đầu (keep-hero). Lối vào: menu Hỗ trợ DN,
 * ô dịch vụ trang chủ. Dữ liệu: core/services/support-programs.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getSupportPrograms, SUPPORT_PROGRAMS_PATH } from '@/core/services/support-programs'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { HeroBars } from '@/features/van-ban-phap-luat/HeroBars'
import { ProgramBoard } from '@/features/chuong-trinh-ho-tro/ProgramBoard'

const DESCRIPTION = 'Tổng hợp các chương trình hỗ trợ doanh nghiệp nhỏ và vừa ở cấp trung ương và cấp địa phương.'

export const metadata = buildMetadata({
  title: 'Chương trình hỗ trợ DNNVV',
  description: DESCRIPTION,
  path: SUPPORT_PROGRAMS_PATH,
})

// Chiều cao (%) 8 cột biểu đồ trang trí, theo ảnh thiết kế web.
const BARS = [47, 76, 62, 90, 81, 100, 73, 100]

export default async function SupportProgramsPage() {
  const columns = await getSupportPrograms()
  return (
    <div className="page-full keep-hero ct-page">
      <MobileAppBar title="Chương trình hỗ trợ DNNVV" backHref="/" />
      <PageHero
        title="Chương trình hỗ trợ DNNVV"
        description={DESCRIPTION}
        // Ảnh thiết kế không có breadcrumb ở dải đầu: ẩn khỏi mắt nhìn, giữ JSON-LD BreadcrumbList.
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Chương trình hỗ trợ DNNVV', path: SUPPORT_PROGRAMS_PATH },
        ]}
        aside={<HeroBars bars={BARS} />}
      />
      <ProgramBoard columns={columns} />
    </div>
  )
}
