/**
 * Trang "/ho-tro-doanh-nghiep/thong-tin-thi-truong": Thông tin thị trường, ngành hàng cho Bạn đọc (Figma web +
 * điện thoại). Server Component; tìm kiếm, carousel ở features/market-info.
 */

import { getMarketInfo } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { MarketInfo } from '@/features/market-info/MarketInfo'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const PATH = '/ho-tro-doanh-nghiep/thong-tin-thi-truong'

export const metadata = buildMetadata({
  title: 'Thông tin thị trường, ngành hàng',
  description: 'Báo cáo ngành, báo cáo thị trường, bản tin và nhà cung cấp thông tin cho doanh nghiệp nhỏ và vừa.',
  path: PATH,
})

export default async function MarketInfoPage() {
  const data = await getMarketInfo()
  return (
    <div className="page-full mk-page">
      <MobileAppBar title="Thông tin thị trường, ngành hàng" />
      <PageHero
        title="Thông tin thị trường, ngành hàng"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Thông tin thị trường, ngành hàng', path: PATH },
        ]}
      />
      <MarketInfo data={data} />
    </div>
  )
}
