/**
 * Trang "/ho-tro-doanh-nghiep/thong-tin-thi-truong/bao-cao-thi-truong": Báo cáo thị trường cho Bạn đọc (Figma web + điện thoại: tìm nhanh, tìm nâng cao, bảng lọc).
 * Server Component; lọc, sắp xếp ở features/market-info/ReportList. Trang tĩnh: `?linh-vuc=`, `?tab=nang-cao` được
 * đọc ở client nên không làm trang chuyển sang render theo yêu cầu.
 */

import { getReportList, MARKET_INFO_PATH, REPORT_CONFIG } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ReportList } from '@/features/market-info/ReportList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const config = REPORT_CONFIG['thi-truong']

export const metadata = buildMetadata({
  title: config.title,
  description: 'Tra cứu báo cáo thị trường theo lĩnh vực, nhà cung cấp và loại báo cáo dành cho doanh nghiệp nhỏ và vừa.',
  path: config.path,
})

export default async function MarketReportsPage() {
  const data = await getReportList('thi-truong')
  return (
    <div className="page-full br-page">
      <MobileAppBar title={config.title} backHref={MARKET_INFO_PATH} />
      <PageHero
        title={config.title}
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thông tin thị trường, ngành hàng', path: MARKET_INFO_PATH },
          { name: config.title, path: config.path },
        ]}
      />
      <ReportList config={config} data={data} />
    </div>
  )
}
