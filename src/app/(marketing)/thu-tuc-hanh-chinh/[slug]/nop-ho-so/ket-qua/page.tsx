/**
 * Nộp hồ sơ, bước 4 kết quả gửi: "/thu-tuc-hanh-chinh/[slug]/nop-ho-so/ket-qua"
 * (Figma "Gửi thành công" / "Gửi không thành công").
 * Mặc định là thành công; thêm ?trang-thai=that-bai để xem màn thất bại (chưa có backend nên không có lỗi thật).
 * Khối: h1 → Tiến độ hồ sơ → thẻ kết quả (biểu tượng, tiêu đề, bảng thông tin) → thao tác.
 * Server Component, noIndex, không đưa vào sitemap.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProcedureDetail, getSubmissionResult } from '@/core/services/procedures'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ApplicationProgress } from '@/features/thu-tuc-hanh-chinh/ApplicationProgress'
import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'

const LIST_PATH = '/thu-tuc-hanh-chinh'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ 'trang-thai'?: string | string[] }>
}

async function readProps({ params, searchParams }: Props) {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  const failed = (await searchParams)['trang-thai'] === 'that-bai'
  return { slug, procedure, result: getSubmissionResult(failed) }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, procedure, result } = await readProps(props)
  return buildMetadata({
    title: `${result.heading}: ${procedure.title}`,
    description: result.message,
    path: `${LIST_PATH}/${slug}/nop-ho-so/ket-qua`,
    noIndex: true,
  })
}

export default async function SubmissionResultPage(props: Props) {
  const { slug, procedure, result } = await readProps(props)
  const detailPath = `${LIST_PATH}/${slug}`
  const applicationPath = `${detailPath}/nop-ho-so`

  const rows = [
    { label: 'Kết quả gửi', value: result.outcome },
    { label: 'Tên thủ tục', value: procedure.title },
    { label: 'Mã hồ sơ', value: result.code },
    { label: 'Người nộp', value: result.submitter },
    { label: 'Thời gian gửi', value: result.sentAt },
    { label: 'Trạng thái', value: result.status },
    { label: 'Ghi chú', value: result.note },
    { label: 'Phản hồi', value: result.response },
  ]

  return (
    <div className="application application-result">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thủ tục hành chính', path: LIST_PATH },
          { name: procedure.title, path: detailPath },
          { name: 'Nộp hồ sơ', path: applicationPath },
          { name: 'Kết quả gửi', path: `${applicationPath}/ket-qua` },
        ]}
      />

      <h1>{procedure.applicationTitle}</h1>
      {/* Thành công: cả 4 bước xong. Thất bại: bước 4 vẫn đang làm. */}
      <ApplicationProgress current={result.failed ? 3 : 4} />

      <section className={`result-card${result.failed ? ' is-failed' : ''}`} aria-labelledby="result-title">
        <span className="result-icon" aria-hidden>
          {result.failed ? '!' : '✓'}
        </span>
        <h2 id="result-title">{result.heading}</h2>
        <p>{result.message}</p>
        <dl className="summary-grid review-grid">
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="application-actions result-actions">
        <Link href={detailPath} className="application-button">
          Về trang thủ tục
        </Link>
        {result.failed ? (
          <Link href={`${applicationPath}/kiem-tra-ho-so`} className="application-button is-primary">
            Gửi lại hồ sơ
          </Link>
        ) : (
          <Link href="/ho-so-cua-toi" className="application-button is-primary">
            Xem hồ sơ của tôi
          </Link>
        )}
      </div>
    </div>
  )
}
