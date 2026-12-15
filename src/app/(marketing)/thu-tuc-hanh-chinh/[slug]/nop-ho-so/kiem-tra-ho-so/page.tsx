/**
 * Nộp hồ sơ, bước 3 "Kiểm tra hồ sơ": "/thu-tuc-hanh-chinh/[slug]/nop-ho-so/kiem-tra-ho-so"
 * (Figma "Kiểm tra hồ sơ").
 * Khối: h1 → Tiến độ hồ sơ → tóm tắt, xem đầy đủ, xác nhận gửi, thao tác (ReviewForm).
 * Trang biểu mẫu: noIndex, không đưa vào sitemap.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProcedureDetail, procedureDetails } from '@/core/services/procedures'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ApplicationProgress } from '@/features/thu-tuc-hanh-chinh/ApplicationProgress'
import { ReviewForm } from '@/features/thu-tuc-hanh-chinh/ReviewForm'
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
    title: `Kiểm tra hồ sơ: ${procedure.title}`,
    description: `Xem lại và xác nhận hồ sơ: ${procedure.title.toLowerCase()}.`,
    path: `${LIST_PATH}/${slug}/nop-ho-so/kiem-tra-ho-so`,
    noIndex: true,
  })
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  const detailPath = `${LIST_PATH}/${slug}`
  const applicationPath = `${detailPath}/nop-ho-so`
  const audience = procedure.summary.find((item) => item.label === 'Đối tượng thực hiện')?.value ?? '—'

  return (
    <div className="application">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thủ tục hành chính', path: LIST_PATH },
          { name: procedure.title, path: detailPath },
          { name: 'Nộp hồ sơ', path: applicationPath },
          { name: 'Kiểm tra hồ sơ', path: `${applicationPath}/kiem-tra-ho-so` },
        ]}
      />

      <h1>{procedure.applicationTitle}</h1>
      <ApplicationProgress current={2} />
      <ReviewForm
        slug={slug}
        procedureTitle={procedure.title}
        audience={audience}
        groups={procedure.attachments}
        declarationHref={applicationPath}
        attachmentHref={`${applicationPath}/thanh-phan-ho-so`}
      />
    </div>
  )
}
