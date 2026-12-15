/**
 * Trang "/ho-tro-doanh-nghiep/thong-tin-thi-truong/nha-cung-cap/[slug]": chi tiết nhà cung cấp thị trường, ngành hàng
 * (Figma web + điện thoại). Server Component; thông tin và bảng ấn phẩm ở features/market-info/SupplierDetail.
 * h1 là "Nhà cung cấp thị trường, ngành hàng" như Figma (tên nhà cung cấp là h2 trong khối thông tin).
 * Dữ liệu mẫu: slug không có trong danh sách thì 404.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMarketInfo, getSupplier, MARKET_INFO_PATH, supplierPath } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { SupplierDetail } from '@/features/market-info/SupplierDetail'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getMarketInfo()).suppliers.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supplier = await getSupplier(slug)
  if (!supplier) notFound()
  return buildMetadata({
    title: `${supplier.name} – Nhà cung cấp thị trường, ngành hàng`,
    description: supplier.intro[0],
    path: supplierPath(slug),
  })
}

export default async function SupplierPage({ params }: Props) {
  const { slug } = await params
  const supplier = await getSupplier(slug)
  if (!supplier) notFound()
  return (
    <div className="page-full sd-page">
      <MobileAppBar title="Nhà cung cấp" backHref={MARKET_INFO_PATH} />
      <PageHero
        title="Nhà cung cấp thị trường, ngành hàng"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thông tin thị trường, ngành hàng', path: MARKET_INFO_PATH },
          { name: 'Nhà cung cấp', path: supplierPath(slug) },
        ]}
      />
      <SupplierDetail supplier={supplier} />
    </div>
  )
}
