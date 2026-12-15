/**
 * Trang "/ho-tro-doanh-nghiep/thong-tin-thi-truong/bao-cao-nganh": Báo cáo ngành cho Bạn đọc (Figma web + điện thoại:
 * tìm nhanh, tìm nâng cao, bảng lọc). Server Component; lọc, sắp xếp ở features/market-info/IndustryReports.
 * Trang tĩnh: `?linh-vuc=`, `?tab=nang-cao` được đọc ở client nên không làm trang chuyển sang render theo yêu cầu.
 */

import { getIndustryReports, INDUSTRY_REPORTS_PATH, MARKET_INFO_PATH } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { IndustryReports } from '@/features/market-info/IndustryReports'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

export const metadata = buildMetadata({
  title: 'Báo cáo ngành',
  description: 'Tra cứu báo cáo ngành theo lĩnh vực nghiên cứu, nhà cung cấp và loại báo cáo dành cho doanh nghiệp nhỏ và vừa.',
  path: INDUSTRY_REPORTS_PATH,
})

export default async function IndustryReportsPage() {
  const data = await getIndustryReports()
  return (
    <div className="page-full br-page">
      <MobileAppBar title="Báo cáo ngành" backHref={MARKET_INFO_PATH} />
      <PageHero
        title="Báo cáo ngành"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thông tin thị trường, ngành hàng', path: MARKET_INFO_PATH },
          { name: 'Báo cáo ngành', path: INDUSTRY_REPORTS_PATH },
        ]}
      />
      <IndustryReports data={data} />
    </div>
  )
}
