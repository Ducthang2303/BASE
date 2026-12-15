/**
 * Route `/phe-duyet-su-kien`: hàng chờ của Kiểm duyệt nội dung (sự kiện chờ phê duyệt, bài tổng hợp chờ duyệt).
 * noIndex, không vào sitemap (trang quản trị). Vào từ danh mục thả xuống "Tin tức".
 * `?tab=summaries` mở thẳng tab bài tổng hợp (nút quay lại từ màn xem xét bài).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { ReviewList } from '@/features/su-kien/ReviewList'

export const metadata = buildMetadata({ title: 'Phê duyệt sự kiện', path: '/phe-duyet-su-kien', noIndex: true })

type Props = { searchParams: Promise<{ tab?: string }> }

export default async function ReviewListPage({ searchParams }: Props) {
  const { tab } = await searchParams
  return <ReviewList initialTab={tab === 'summaries' ? 'summaries' : 'events'} />
}
