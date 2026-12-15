/**
 * Trang "/ho-so-cua-toi/[code]/bo-sung-tai-lieu" (Figma "Bổ sung tài liệu").
 * Khối: breadcrumb → cột tài khoản | dải tiêu đề, I. Thông tin hồ sơ, II. Yêu cầu, III. Tài liệu (SupplementForm).
 * Chỉ mở được với hồ sơ đang "Cần bổ sung"; dữ liệu mẫu. Trang riêng của người dùng: noIndex, không vào sitemap.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { dossierDetail, getDossiers } from '@/core/services/dossiers'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { DossierAccountAside } from '@/features/dossiers/DossierAccountAside'
import { StatusPill, supplementHref } from '@/features/dossiers/status'
import { SupplementForm } from '@/features/dossiers/SupplementForm'
import { Breadcrumb } from '@/shared/components/seo/Breadcrumb'
import { ProfileOutlined } from '@/shared/components/ui/icons'

type Props = { params: Promise<{ code: string }> }

export async function generateStaticParams() {
  const dossiers = await getDossiers()
  return dossiers.filter((d) => d.status === 'supplement').map((d) => ({ code: d.code.toLowerCase() }))
}

async function findDossier(code: string) {
  const dossiers = await getDossiers()
  const dossier = dossiers.find((d) => d.code.toLowerCase() === code && d.status === 'supplement')
  if (!dossier) notFound()
  return { dossier, dossiers }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dossier } = await findDossier((await params).code)
  return buildMetadata({
    title: `Bổ sung tài liệu hồ sơ ${dossier.code}`,
    description: `Đính kèm tài liệu còn thiếu cho hồ sơ ${dossier.code}.`,
    path: supplementHref(dossier.code),
    noIndex: true,
  })
}

export default async function SupplementPage({ params }: Props) {
  const { dossier, dossiers } = await findDossier((await params).code)
  const info = [
    { label: 'Mã hồ sơ', value: dossier.code },
    { label: 'Đối tượng', value: dossier.audience },
    { label: 'Ngày gửi', value: dossier.sentAt },
    { label: 'Người nộp', value: dossierDetail.applicant[0].value },
    { label: 'Trạng thái', value: <StatusPill status={dossier.status} /> },
    { label: 'Tên thủ tục', value: dossier.procedureTitle },
  ]

  return (
    <div className="dossiers supplement">
      <Breadcrumb
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hồ sơ của tôi', path: '/ho-so-cua-toi' },
          { name: 'Bổ sung tài liệu', path: supplementHref(dossier.code) },
        ]}
      />

      <div className="dossiers-layout">
        <DossierAccountAside total={dossiers.length} supplement={dossiers.filter((d) => d.status === 'supplement').length} />

        <div className="dossiers-main">
          <header className="dossiers-banner">
            <span aria-hidden>
              <ProfileOutlined />
            </span>
            <div>
              <h1>Bổ sung tài liệu hồ sơ</h1>
              <p>Thủ tục: {dossier.procedureTitle}</p>
            </div>
          </header>

          <details className="application-section" open>
            <summary>
              <h2>I. Thông tin hồ sơ</h2>
            </summary>
            <dl className="application-section-body supplement-info">
              {info.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </details>

          <details className="application-section" open>
            <summary>
              <h2>II. Yêu cầu bổ sung tài liệu</h2>
            </summary>
            <div className="application-section-body">
              <div className="supplement-note">
                <strong>Yêu cầu bổ sung tài liệu</strong>
                <p>{dossierDetail.supplement.note}</p>
              </div>
            </div>
          </details>

          <SupplementForm code={dossier.code} documents={dossierDetail.supplement.documents} />
        </div>
      </div>
    </div>
  )
}
