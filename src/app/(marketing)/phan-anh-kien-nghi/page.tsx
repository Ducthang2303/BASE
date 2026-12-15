/**
 * Trang "/phan-anh-kien-nghi" (Figma "Phản ánh, kiến nghị"). Server Component; phần tương tác ở features/phan-anh-kien-nghi.
 * Đã đăng nhập (tài khoản mẫu) thì biểu mẫu điền sẵn; `?mau=trong` để xem màn "biểu mẫu trống" khi còn dữ liệu mẫu.
 * `?tab=cua-toi` mở thẳng tab "Phản ánh của tôi"; canonical vẫn là đường dẫn không tham số.
 * Hai tham số đọc ở client (FeedbackScreen) để trang vẫn là HTML tĩnh (docs/SEO.md mục 7).
 */

import { DEMO_DN_LOGIN } from '@/core/services/current-user'
import { getMyFeedback } from '@/core/services/feedback'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FeedbackScreen } from '@/features/phan-anh-kien-nghi/FeedbackScreen'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'

const PATH = '/phan-anh-kien-nghi'

export const metadata = buildMetadata({
  title: 'Phản ánh, kiến nghị',
  description: 'Gửi phản ánh, kiến nghị của doanh nghiệp nhỏ và vừa; theo dõi quá trình tiếp nhận và trả lời.',
  path: PATH,
})

export default async function FeedbackPage() {
  const items = DEMO_DN_LOGIN ? await getMyFeedback() : []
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
      <FeedbackScreen hasAccount={DEMO_DN_LOGIN} initialItems={items} />
    </div>
  )
}
