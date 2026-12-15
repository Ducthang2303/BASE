/**
 * Trang "/su-kien": Sự kiện doanh nghiệp, trang chung cho mọi người xem (Figma 580:3100 web, 580:3325 mobile).
 * Bố cục: PageHero (h1 + mô tả + biểu đồ cột trang trí) → EventList (lọc, tab trạng thái, 3 khối Đang diễn ra /
 * Sắp diễn ra / Đã kết thúc, mỗi khối 4 thẻ/trang). Dữ liệu mẫu ở core/services/events.ts.
 * Server Component; ?trang-thai= chọn tab mở sẵn (link "Xem tất cả" của từng khối). Đã có trong sitemap.
 * Thẻ sự kiện trỏ tới /su-kien/[slug]. Điện thoại: thanh MobileAppBar "‹ Sự kiện doanh nghiệp" (về Tin tức) + dải đầu.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EVENT_STATUSES, getEvents } from '@/core/services/public-events'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { PageHero } from '@/shared/components/ui/PageHero'
import { EventList, type EventTab } from '@/features/su-kien/PublicEventList'

const PATH = '/su-kien'

export const metadata = buildMetadata({
  title: 'Sự kiện doanh nghiệp',
  description: 'Cập nhật các hội nghị, diễn đàn, hội thảo, triển lãm và chương trình hỗ trợ doanh nghiệp nhỏ và vừa.',
  path: PATH,
})

// Chiều cao (%) các cột của biểu đồ trang trí, theo Figma.
const BARS = [35, 70, 47, 85, 62, 100, 76, 54]

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ 'trang-thai'?: string }> }) {
  const [events, params] = await Promise.all([getEvents(), searchParams])
  const status = EVENT_STATUSES.find((s) => s.value === params['trang-thai'])?.value
  const tab: EventTab = status ?? 'tat-ca'

  return (
    // keep-hero: trang này trên điện thoại vẫn hiện dải đầu dưới MobileAppBar (Figma 580:3325), khác trang Giới thiệu.
    <div className="page-full keep-hero">
      <MobileAppBar title="Sự kiện doanh nghiệp" backHref="/tin-tuc" />
      <PageHero
        title="Sự kiện doanh nghiệp"
        description="Cập nhật các hội nghị, diễn đàn, hội thảo, triển lãm và chương trình hỗ trợ doanh nghiệp nhỏ và vừa."
        // Figma 580:3100 không có breadcrumb ở dải đầu: ẩn khỏi mắt nhìn, vẫn giữ JSON-LD BreadcrumbList.
        hideBreadcrumb
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          // Figma sự kiện đặt Sự kiện dưới Tin tức.
          { name: 'Tin tức', path: '/tin-tuc' },
          { name: 'Sự kiện doanh nghiệp', path: PATH },
        ]}
        aside={
          <div className="hero-bars">
            {BARS.map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        }
      />
      <div className="container">
        {/* key: bấm "Xem tất cả" (đổi ?trang-thai=) thì dựng lại danh sách với tab mới. */}
        <EventList key={tab} events={events} initialTab={tab} />
      </div>
    </div>
  )
}
