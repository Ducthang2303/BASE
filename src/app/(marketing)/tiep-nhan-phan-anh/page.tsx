/**
 * Route "/tiep-nhan-phan-anh": Quản trị hệ thống tiếp nhận phản ánh, kiến nghị (Figma "MH 05").
 * Trang quản trị: noIndex, không vào sitemap.
 */

import { getAdminFeedbacks } from '@/core/services/feedback-admin'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { AdminFeedbackList } from '@/features/phan-anh-kien-nghi/AdminFeedbackList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const PATH = '/tiep-nhan-phan-anh'

export const metadata = buildMetadata({ title: 'Tiếp nhận phản ánh, kiến nghị', path: PATH, noIndex: true })

export default async function AdminFeedbackPage() {
  const items = await getAdminFeedbacks()
  return (
    <div className="page-full fbq-page">
      <MobileAppBar title="Tiếp nhận phản ánh" />
      <PageHero
        title="Tiếp nhận phản ánh, kiến nghị"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Tiếp nhận phản ánh', path: PATH },
        ]}
      />
      <AdminFeedbackList initialItems={items} />
    </div>
  )
}
