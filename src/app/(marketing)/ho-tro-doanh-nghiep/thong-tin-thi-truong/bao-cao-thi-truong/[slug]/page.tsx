/**
 * Trang "/ho-tro-doanh-nghiep/thong-tin-thi-truong/bao-cao-thi-truong/[slug]": chi tiết một báo cáo thị trường (Figma web + điện thoại). Dùng lại giao diện chi tiết ấn phẩm
 * (features/market-info/PublicationDetail). h1 là "Thông tin thị trường, ngành hàng" như Figma, tiêu đề báo cáo là h2.
 * Dữ liệu mẫu: slug lạ thì 404.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getReport, getReportList, MARKET_INFO_PATH, REPORT_CONFIG, reportPath } from '@/core/services/market-info'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { PublicationDetail } from '@/features/market-info/PublicationDetail'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

type Props = { params: Promise<{ slug: string }> }

const KIND = 'thi-truong'
const config = REPORT_CONFIG[KIND]

export async function generateStaticParams() {
  return (await getReportList(KIND)).reports.map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getReport(KIND, slug)
  if (!data) notFound()
  return buildMetadata({ title: data.title, description: data.description[0], path: reportPath(KIND, slug) })
}

export default async function MarketReportDetailPage({ params }: Props) {
  const { slug } = await params
  const data = await getReport(KIND, slug)
  if (!data) notFound()
  return (
    <div className="page-full pd-page">
      <MobileAppBar title={config.title} backHref={config.path} />
      <PageHero
        title="Thông tin thị trường, ngành hàng"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thông tin thị trường, ngành hàng', path: MARKET_INFO_PATH },
          { name: config.title, path: reportPath(KIND, slug) },
        ]}
      />
      {/* Cục APED không có trang nhà cung cấp (supplier.slug rỗng) nên "Xem tất cả" về danh sách. */}
      <PublicationDetail
        data={data}
        supplierHref={data.supplier.slug ? `${MARKET_INFO_PATH}/nha-cung-cap/${data.supplier.slug}` : config.path}
        fieldHref={config.path}
      />
    </div>
  )
}
