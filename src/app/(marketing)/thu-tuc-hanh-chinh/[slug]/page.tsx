/**
 * Trang chi tiết thủ tục "/thu-tuc-hanh-chinh/[slug]" (Figma "Chi tiết thủ tục - theo mẫu Cổng dịch vụ công").
 * Khối theo layer Figma: title-row → full-summary (lưới 8 ô) → a-main (a-left: các info-section,
 * a-right: thủ tục liên quan). Header/footer dùng chung ở app/layout.tsx.
 * Điện thoại (≤ 860px): 1 cột, mỗi dòng bảng thành một thẻ (nhãn cột lấy từ data-label).
 * Server Component, prerender theo generateStaticParams.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PUBLIC_SERVICE_URL, getProcedureDetail, getProcedures, procedureDetails } from '@/core/services/procedures'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'
import { FileTextOutlined } from '@/shared/components/ui/icons'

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
    title: procedure.title,
    description: `Trình tự, cách thức, thành phần hồ sơ và căn cứ pháp lý: ${procedure.title.toLowerCase()}.`,
    path: `${LIST_PATH}/${slug}`,
  })
}

/** Bảng dữ liệu; widths là tỉ lệ cột theo Figma, data-label dùng cho bố cục thẻ trên điện thoại. */
function DataTable({
  caption,
  columns,
  widths,
  rows,
}: {
  caption: string
  columns: string[]
  widths: string[]
  rows: string[][]
}) {
  return (
    <table className="data-table">
      <caption>{caption}</caption>
      <colgroup>
        {widths.map((width, i) => (
          <col key={i} style={{ width }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={columns[j]} data-label={columns[j]}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default async function ProcedureDetailPage({ params }: Props) {
  const { slug } = await params
  const procedure = getProcedureDetail(slug)
  if (!procedure) notFound()
  const related = (await getProcedures()).filter((p) => p.slug !== slug)

  return (
    <article className="procedure-detail">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Thủ tục hành chính', path: LIST_PATH },
          { name: procedure.title, path: `${LIST_PATH}/${slug}` },
        ]}
      />

      <div className="title-row">
        <h1>{procedure.fullTitle}</h1>
        <a href={PUBLIC_SERVICE_URL} className="title-action" target="_blank" rel="noopener noreferrer">
          <FileTextOutlined /> Nộp hồ sơ trực tuyến
        </a>
      </div>

      <dl className="summary-grid">
        {procedure.summary.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="a-main">
        <div className="a-left">
          <section className="info-section">
            <h2>Trình tự thực hiện</h2>
            <ol className="steps">
              {procedure.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="info-section">
            <h2>Cách thức thực hiện</h2>
            <DataTable
              caption="Cách thức thực hiện"
              columns={['Hình thức', 'Thời hạn', 'Mô tả']}
              widths={['18%', '18%', '64%']}
              rows={procedure.methods}
            />
          </section>

          <section className="info-section">
            <h2>Thành phần hồ sơ</h2>
            {procedure.documents.map((group) => (
              <div key={group.title} className="doc-group">
                <h3>{group.title}</h3>
                <DataTable
                  caption={group.title}
                  columns={['STT', 'Tên giấy tờ, tài liệu', 'Mẫu đơn, tờ khai', 'Cách nộp']}
                  widths={['7%', '46%', '27%', '20%']}
                  rows={group.rows.map((row, i) => [String(i + 1), ...row])}
                />
              </div>
            ))}
          </section>

          <section className="info-section">
            <h2>Căn cứ pháp lý</h2>
            <DataTable
              caption="Căn cứ pháp lý"
              columns={['Tên văn bản pháp lý', 'Mã văn bản']}
              widths={['80%', '20%']}
              rows={procedure.legalBases}
            />
          </section>

          <section className="info-section">
            <h2>Cơ quan thực hiện</h2>
            <p>{procedure.agency}</p>
          </section>

          <section className="info-section">
            <h2>Kết quả thực hiện</h2>
            <p>{procedure.result}</p>
          </section>
        </div>

        <aside className="a-right">
          <nav className="related-panel" aria-labelledby="related-title">
            <h2 id="related-title">Thủ tục liên quan</h2>
            <ul>
              {related.map((p) => (
                <li key={p.slug}>
                  <Link href={`${LIST_PATH}/${p.slug}`}>› {p.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </article>
  )
}
