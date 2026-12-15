/**
 * Trang "/su-kien/cua-toi": Sự kiện của tôi (Figma 767:4154): sự kiện doanh nghiệp đã đăng ký, mã vé QR, check-in.
 * noIndex và không vào sitemap: nội dung riêng của tài khoản. Server Component; danh sách ở features/su-kien/MyEventList.
 * ponytail: chưa có đăng nhập thật → chưa chặn bằng authGuard; khi có thì thêm route vào matcher của proxy.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getEvents, todayString } from '@/core/services/public-events'
import { PageHero } from '@/shared/components/ui/PageHero'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { EventExportButtons } from '@/features/su-kien/EventExportButtons'
import { MyEventList } from '@/features/su-kien/MyEventList'

const PATH = '/su-kien/cua-toi'

export const revalidate = 3600

export const metadata = buildMetadata({ title: 'Sự kiện của tôi', path: PATH, noIndex: true })

export default async function MyEventsPage() {
  const events = await getEvents()
  return (
    // ev-dn: phạm vi CSS chỉnh theo Figma màn Người dùng DNNVV (nút, cỡ chữ) – không ảnh hưởng trang khác.
    <div className="page-full ev-dn">
      {/* Điện thoại (Figma 767:4513): thanh "‹ Sự kiện" thay dải đầu trang. */}
      <MobileAppBar title="Sự kiện" backHref="/su-kien/danh-sach" />
      <PageHero
        title="Sự kiện doanh nghiệp"
        description="Theo dõi các sự kiện doanh nghiệp đã đăng ký, mã QR check-in và lịch sử tham dự."
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Tin tức', path: '/tin-tuc' },
          { name: 'Sự kiện', path: '/su-kien/danh-sach' },
          { name: 'Sự kiện của tôi', path: PATH },
        ]}
        actions={<EventExportButtons events={events} mine />}
      />
      <div className="container">
        <MyEventList events={events} today={todayString()} />
      </div>
    </div>
  )
}
