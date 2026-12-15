/**
 * Nộp hồ sơ, bước 2 "Thành phần hồ sơ": "/thu-tuc-hanh-chinh/[slug]/nop-ho-so/thanh-phan-ho-so"
 * (Figma "Đính kèm tài liệu").
 * Khối: h1 → Tiến độ hồ sơ → các khối A/B/C (bảng đính kèm) + thao tác (AttachmentForm).
 * Trang biểu mẫu: noIndex, không đưa vào sitemap.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProcedureDetail, procedureDetails } from '@/core/services/procedures'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ApplicationProgress } from '@/features/thu-tuc-hanh-chinh/ApplicationProgress'
import { AttachmentForm } from '@/features/thu-tuc-hanh-chinh/AttachmentForm'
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
    title: `Đính kèm tài liệu: ${procedure.title}`,
    description: `Đính kèm thành phần hồ sơ: ${procedure.title.toLowerCase()}.`,
    path: `${LIST_PATH}/${slug}/nop-ho-so/thanh-phan-ho-so`,
    noIndex: true,
  })
}

export default async function AttachmentPage({ params }: Props) {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  const detailPath = `${LIST_PATH}/${slug}`
  const applicationPath = `${detailPath}/nop-ho-so`

  return (
    <div className="application">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thủ tục hành chính', path: LIST_PATH },
          { name: procedure.title, path: detailPath },
          { name: 'Nộp hồ sơ', path: applicationPath },
          { name: 'Thành phần hồ sơ', path: `${applicationPath}/thanh-phan-ho-so` },
        ]}
      />

      <h1>{procedure.applicationTitle}</h1>
      <ApplicationProgress current={1} />
      <AttachmentForm slug={slug} groups={procedure.attachments} declarationHref={applicationPath} />
    </div>
  )
}
