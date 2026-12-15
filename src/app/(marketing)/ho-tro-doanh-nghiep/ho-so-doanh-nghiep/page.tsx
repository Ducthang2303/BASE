/**
 * Trang "/ho-tro-doanh-nghiep/ho-so-doanh-nghiep": danh sách doanh nghiệp nhỏ và vừa cho bạn đọc
 * (Figma "MH - Hồ sơ doanh nghiệp"). Server Component; lọc/sắp xếp/phân trang ở features/ho-so-doanh-nghiep.
 */

import { getEnterprises } from '@/core/services/enterprises'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EnterpriseList } from '@/features/ho-so-doanh-nghiep/EnterpriseList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const PATH = '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep'

export const metadata = buildMetadata({
  title: 'Hồ sơ doanh nghiệp nhỏ và vừa',
  description: 'Tra cứu doanh nghiệp nhỏ và vừa theo tên, địa bàn, lĩnh vực ngành nghề và loại hình doanh nghiệp.',
  path: PATH,
})

export default async function EnterprisesPage() {
  const enterprises = await getEnterprises()
  return (
    <div className="page-full ent-page">
      {/* Điện thoại: thanh "‹ Hồ sơ doanh nghiệp" thay dải logo và dải tiêu đề. */}
      <MobileAppBar title="Hồ sơ doanh nghiệp" />
      <PageHero
        title="Hồ sơ doanh nghiệp nhỏ và vừa"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Hồ sơ doanh nghiệp', path: PATH },
        ]}
      />
      <EnterpriseList enterprises={enterprises} />
    </div>
  )
}
