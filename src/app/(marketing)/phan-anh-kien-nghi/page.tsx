/**
 * Trang "/phan-anh-kien-nghi" (Figma "Phản ánh, kiến nghị"). Server Component; phần tương tác ở features/feedback.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FeedbackScreen } from '@/features/feedback/FeedbackScreen'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const PATH = '/phan-anh-kien-nghi'

export const metadata = buildMetadata({
  title: 'Phản ánh, kiến nghị',
  description: 'Gửi phản ánh, kiến nghị của doanh nghiệp nhỏ và vừa; theo dõi quá trình tiếp nhận và trả lời.',
  path: PATH,
})

export default function FeedbackPage() {
  return (
    <div className="page-full fb-page">
      <MobileAppBar title="Phản ánh, kiến nghị" />
      <PageHero
        title="Phản ánh, kiến nghị"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hỗ trợ doanh nghiệp', path: '/ho-tro-doanh-nghiep' },
          { name: 'Phản ánh, kiến nghị', path: PATH },
        ]}
      />
      <FeedbackScreen />
    </div>
  )
}
