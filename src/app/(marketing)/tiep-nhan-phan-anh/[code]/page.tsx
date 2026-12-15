/**
 * Route "/tiep-nhan-phan-anh/[code]": Quản trị hệ thống xem chi tiết và xử lý một phản ánh (Figma).
 * Mã viết thường theo quy ước URL. Trang quản trị: noIndex, không vào sitemap.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAdminFeedback, getAdminFeedbacks } from '@/core/services/feedback-admin'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { AdminFeedbackDetail } from '@/features/phan-anh-kien-nghi/AdminFeedbackDetail'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const LIST_PATH = '/tiep-nhan-phan-anh'

type Props = { params: Promise<{ code: string }> }

export async function generateStaticParams() {
  return (await getAdminFeedbacks()).map((f) => ({ code: f.code.toLowerCase() }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const feedback = await getAdminFeedback(code)
  if (!feedback) notFound()
  return buildMetadata({ title: `Xử lý phản ánh ${feedback.code}`, path: `${LIST_PATH}/${code}`, noIndex: true })
}

export default async function AdminFeedbackDetailPage({ params }: Props) {
  const { code } = await params
  const feedback = await getAdminFeedback(code)
  if (!feedback) notFound()
  return (
    <div className="page-full">
      <MobileAppBar title={feedback.code} backHref={LIST_PATH} />
      <PageHero
        title="Chi tiết, xử lý phản ánh"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: feedback.code, path: `${LIST_PATH}/${code}` },
        ]}
      />
      <AdminFeedbackDetail feedback={feedback} />
    </div>
  )
}
