/**
 * Trang "/ho-tro-doanh-nghiep/ket-noi-doi-tac": Kết nối nhà cung cấp, đối tác
 * (ảnh thiết kế "Kết nối nhà cung cấp, đối tác" web, "Mobile - Kết nối nhà cung cấp, đối tác 2").
 * Dải đầu (h1 + mô tả) → PartnerConnect (thống kê, tìm kiếm, 2 khối kêu gọi, 3 khối danh sách).
 * Điện thoại: MobileAppBar "‹ Kết nối nhà cung cấp, đối tác" + vẫn giữ dải đầu (keep-hero).
 * Lối vào: menu Hỗ trợ DN, ô dịch vụ trang chủ. Dữ liệu: core/services/partner-connect.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getPartnerConnect, PARTNER_CONNECT_PATH } from '@/core/services/partner-connect'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { PartnerConnect } from '@/features/ket-noi-doi-tac/PartnerConnect'

const DESCRIPTION =
  'Tìm kiếm, kết nối và hợp tác với các nhà cung cấp, đối tác uy tín để mở rộng chuỗi giá trị, phát triển sản xuất kinh doanh.'

export const metadata = buildMetadata({
  title: 'Kết nối nhà cung cấp, đối tác',
  description: DESCRIPTION,
  path: PARTNER_CONNECT_PATH,
})

export default async function PartnerConnectPage() {
  const data = await getPartnerConnect()
  return (
    <div className="page-full keep-hero kn-page">
      <MobileAppBar title="Kết nối nhà cung cấp, đối tác" backHref="/" />
      <PageHero
        title="Kết nối nhà cung cấp, đối tác"
        description={DESCRIPTION}
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Kết nối nhà cung cấp, đối tác', path: PARTNER_CONNECT_PATH },
        ]}
      />
      <PartnerConnect data={data} />
    </div>
  )
}
