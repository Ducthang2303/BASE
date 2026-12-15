/**
 * Trang "/phan-anh-kien-nghi" (Figma "Phản ánh, kiến nghị"). Server Component; phần tương tác ở features/feedback.
 * Đã đăng nhập (tài khoản mẫu) thì biểu mẫu điền sẵn; `?mau=trong` để xem màn "biểu mẫu trống" khi còn dữ liệu mẫu.
 * `?tab=cua-toi` mở thẳng tab "Phản ánh của tôi"; canonical vẫn là đường dẫn không tham số.
 */

import { DEMO_DN_LOGIN } from '@/core/services/current-user'
import { getMyFeedback } from '@/core/services/feedback'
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

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ mau?: string; tab?: string }> }) {
  const { mau, tab } = await searchParams
  const loggedIn = DEMO_DN_LOGIN && mau !== 'trong'
  const items = loggedIn ? await getMyFeedback() : []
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
      <FeedbackScreen
        key={String(loggedIn)}
        loggedIn={loggedIn}
        initialTab={tab === 'cua-toi' ? 'mine' : 'form'}
        initialItems={items}
      />
    </div>
  )
}
