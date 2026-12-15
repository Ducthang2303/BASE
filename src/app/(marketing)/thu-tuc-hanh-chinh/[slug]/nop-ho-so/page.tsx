/**
 * Nộp hồ sơ trực tuyến "/thu-tuc-hanh-chinh/[slug]/nop-ho-so", bước 1 "Thông tin hồ sơ"
 * (Figma "Thông tin hồ sơ – Đề xuất hỗ trợ doanh nghiệp – Desktop 1440").
 * Khối: Giới thiệu thủ tục (h1) → Tiến độ hồ sơ (4 bước) → Biểu mẫu + Thao tác hồ sơ (ApplicationForm).
 * Trang biểu mẫu: noIndex, không đưa vào sitemap. Header/footer dùng chung ở app/layout.tsx.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProcedureDetail, procedureDetails } from '@/core/services/procedures'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ApplicationForm } from '@/features/thu-tuc-hanh-chinh/ApplicationForm'
import { ApplicationProgress } from '@/features/thu-tuc-hanh-chinh/ApplicationProgress'
import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'

const LIST_PATH = '/thu-tuc-hanh-chinh'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return procedureDetails.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  return buildMetadata({
    title: `Nộp hồ sơ: ${procedure.title}`,
    description: `Nộp hồ sơ trực tuyến: ${procedure.title.toLowerCase()}.`,
    path: `${LIST_PATH}/${slug}/nop-ho-so`,
    noIndex: true,
  })
}

export default async function ApplicationPage({ params }: Props) {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  const detailPath = `${LIST_PATH}/${slug}`

  return (
    <div className="application">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thủ tục hành chính', path: LIST_PATH },
          { name: procedure.title, path: detailPath },
          { name: 'Nộp hồ sơ', path: `${detailPath}/nop-ho-so` },
        ]}
      />

      <h1>{procedure.applicationTitle}</h1>

      <ApplicationProgress current={0} />
      <ApplicationForm slug={slug} cancelHref={detailPath} />
    </div>
  )
}
