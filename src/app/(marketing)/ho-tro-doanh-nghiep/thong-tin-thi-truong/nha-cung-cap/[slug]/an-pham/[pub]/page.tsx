/**
 * Trang ".../nha-cung-cap/[slug]/an-pham/[pub]": chi tiết ấn phẩm của nhà cung cấp (Figma web + điện thoại).
 * Server Component; nội dung ở features/market-info/PublicationDetail. h1 là "Thông tin thị trường, ngành hàng" như
 * Figma, tiêu đề ấn phẩm là h2; breadcrumb cuối ghi tên nhà cung cấp (đúng Figma) và trỏ về trang nhà cung cấp.
 * Dữ liệu mẫu: slug lạ thì 404.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMarketInfo, getPublication, getSupplier, MARKET_INFO_PATH, publicationPath, supplierPath } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { PublicationDetail } from '@/features/market-info/PublicationDetail'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

type Props = { params: Promise<{ slug: string; pub: string }> }

export async function generateStaticParams() {
  const suppliers = await Promise.all((await getMarketInfo()).suppliers.map((s) => getSupplier(s.slug)))
  return suppliers.flatMap((s) => (s ? s.publications.map((p) => ({ slug: s.slug, pub: p.slug })) : []))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, pub } = await params
  const data = await getPublication(slug, pub)
  if (!data) notFound()
  return buildMetadata({
    title: data.title,
    description: data.description[0],
    path: publicationPath(slug, pub),
  })
}

export default async function PublicationPage({ params }: Props) {
  const { slug, pub } = await params
  const data = await getPublication(slug, pub)
  if (!data) notFound()
  return (
    <div className="page-full pd-page">
      <MobileAppBar title="Chi tiết ấn phẩm" backHref={supplierPath(slug)} />
      <PageHero
        title="Thông tin thị trường, ngành hàng"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thông tin thị trường, ngành hàng', path: MARKET_INFO_PATH },
          { name: data.supplier.name, path: supplierPath(slug) },
        ]}
      />
      <PublicationDetail data={data} supplierHref={supplierPath(slug)} fieldHref={MARKET_INFO_PATH} />
    </div>
  )
}
