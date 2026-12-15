/**
 * Trang "/van-ban-phap-luat/[slug]": chi tiết văn bản pháp luật (ảnh thiết kế "Chi tiết văn bản pháp luật - Web").
 * Dải đầu "Văn bản pháp luật" (không mô tả, biểu đồ cột) → h1 tên văn bản → khối "Thông tin chung" (2 cột nhãn/giá trị)
 * → hàng 2 khối: "Nội dung chi tiết" (khung cuộn) | "Tệp đính kèm (n)".
 * Điện thoại: chưa có ảnh thiết kế → lấy bố cục web xếp dọc (Thông tin chung 1 cột, Nội dung, Tệp đính kèm),
 * thanh MobileAppBar "‹ Văn bản pháp luật" quay về danh sách, giữ dải đầu như màn danh sách mobile.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getLegalDoc,
  getLegalDocs,
  LEGAL_DOC_TYPE_LABELS,
  LEGAL_DOCS_PATH,
  toIsoDate,
  type LegalDoc,
} from '@/core/services/legal-docs'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { FileList } from '@/shared/components/ui/FileList'
import { HeroBars } from '@/features/van-ban-phap-luat/HeroBars'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Chiều cao (%) các cột biểu đồ trang trí, theo ảnh thiết kế chi tiết.
const BARS = [42, 60, 85, 62, 100, 75]

export async function generateStaticParams() {
  return (await getLegalDocs()).map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const doc = await getLegalDoc(slug)
  if (!doc) notFound()
  return buildMetadata({
    title: doc.title,
    description: doc.summary,
    path: `${LEGAL_DOCS_PATH}/${slug}`,
    article: { publishedTime: toIsoDate(doc.issuedAt), authors: [doc.agency] },
  })
}

/** Dòng sau phần căn cứ: Quyết định ghi "QUYẾT ĐỊNH:", văn bản khác "QUY ĐỊNH:". */
const enactLine = (d: LegalDoc) => (d.type === 'quyet-dinh' ? 'QUYẾT ĐỊNH:' : 'QUY ĐỊNH:')

export default async function LegalDocPage({ params }: Props) {
  const { slug } = await params
  const doc = await getLegalDoc(slug)
  if (!doc) notFound()

  const info: [string, string][][] = [
    [
      ['Số, ký hiệu', doc.number],
      ['Loại văn bản', LEGAL_DOC_TYPE_LABELS[doc.type]],
      ['Ngày ban hành', doc.issuedAt],
    ],
    [
      ['Cơ quan ban hành', doc.agency],
      ['Ngày có hiệu lực', doc.effectiveAt],
      ['Trích yếu', doc.summary],
    ],
  ]

  return (
    <div className="page-full keep-hero vb-page vb-detail-page">
      <MobileAppBar title="Văn bản pháp luật" backHref={LEGAL_DOCS_PATH} />
      <PageHero
        title="Văn bản pháp luật"
        // h1 của trang là tên văn bản bên dưới.
        titleAs="p"
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Văn bản pháp luật', path: LEGAL_DOCS_PATH },
          { name: doc.number, path: `${LEGAL_DOCS_PATH}/${doc.slug}` },
        ]}
        aside={<HeroBars bars={BARS} />}
      />

      <div className="container vb-detail">
        <h1 className="vb-detail-title">{doc.title}</h1>

        <section className="vb-box vb-info" aria-labelledby="vb-info-title">
          <h2 id="vb-info-title" className="vb-box-title">
            Thông tin chung
          </h2>
          <div className="vb-info-grid">
            {info.map((col, i) => (
              <dl key={i} className="vb-info-col">
                {col.map(([label, value]) => (
                  <div key={label} className="vb-info-row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </section>

        <div className="vb-detail-grid">
          <section className="vb-box vb-content" aria-labelledby="vb-content-title">
            <h2 id="vb-content-title" className="vb-box-title vb-box-title-line">
              Nội dung chi tiết
            </h2>
            {/* tabIndex: khung cuộn được bằng bàn phím. */}
            <div className="vb-content-scroll" tabIndex={0} aria-label="Nội dung văn bản">
              <div className="vb-doc-head">
                <p className="vb-doc-kind">{LEGAL_DOC_TYPE_LABELS[doc.type].toUpperCase()}</p>
                <p className="vb-doc-subject">{doc.subject}</p>
                <hr />
              </div>
              {doc.preamble.map((p) => (
                <p key={p} className="vb-doc-preamble">
                  {p}
                </p>
              ))}
              <p className="vb-doc-enact">{enactLine(doc)}</p>
              {doc.articles.map((a) => (
                <div key={a.title} className="vb-doc-article">
                  <h3>{a.title}</h3>
                  <p>{a.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="tep-dinh-kem" className="vb-box vb-files" aria-labelledby="vb-files-title">
            <h2 id="vb-files-title" className="vb-box-title">
              Tệp đính kèm ({doc.files.length})
            </h2>
            <FileList files={doc.files.map((f) => ({ name: f.name, href: f.href, meta: `PDF · ${f.size}` }))} />
          </section>
        </div>
      </div>
    </div>
  )
}
