/**
 * Trang "/ho-tro-doanh-nghiep/ho-so-doanh-nghiep": Hồ sơ doanh nghiệp nhỏ và vừa cho Bạn đọc
 * (ảnh thiết kế "MH - Hồ sơ doanh nghiệp danh sách - Bạn đọc" web + mobile, "· Bộ lọc - Bạn đọc").
 * Máy tính: dải đầu trang (breadcrumb + h1) → khối Tra cứu → khối danh sách. Điện thoại: thanh "‹ Hồ sơ doanh nghiệp"
 * thay dải đầu trang. Server Component; tra cứu, sắp xếp, phân trang ở features/companies/CompanyDirectory.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getCompanies } from '@/core/services/companies'
import { PageHero } from '@/shared/components/ui/PageHero'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { CompanyDirectory } from '@/features/companies/CompanyDirectory'

const PATH = '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep'

export const metadata = buildMetadata({
  title: 'Hồ sơ doanh nghiệp nhỏ và vừa',
  description: 'Tra cứu hồ sơ doanh nghiệp nhỏ và vừa theo tên, tỉnh/thành phố, lĩnh vực ngành nghề và loại hình doanh nghiệp.',
  path: PATH,
})

export default async function CompanyProfilesPage() {
  const companies = await getCompanies()
  return (
    <div className="page-full hs-page">
      <MobileAppBar title="Hồ sơ doanh nghiệp" backHref="/" />
      <PageHero
        title="Hồ sơ doanh nghiệp nhỏ và vừa"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Hồ sơ doanh nghiệp', path: PATH },
        ]}
      />
      <CompanyDirectory companies={companies} />
    </div>
  )
}
