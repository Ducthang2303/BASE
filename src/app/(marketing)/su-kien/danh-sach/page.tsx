/**
 * Trang "/su-kien/danh-sach": danh sách sự kiện cho Người dùng DNNVV (Figma 767:3246): bộ lọc bên trái,
 * tab Tất cả / Sự kiện của tôi, đăng ký tham dự ngay trên thẻ. Khác /su-kien (trang chung cho bạn đọc, 580:3100).
 * Server Component; phần tương tác ở features/su-kien/DnEventList. revalidate 1 giờ để "hôm nay" (hạn đăng ký) không đóng băng.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getEvents, todayString } from '@/core/services/public-events'
import { PageHero } from '@/shared/components/ui/PageHero'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { DnEventList } from '@/features/su-kien/DnEventList'
import { EventExportButtons } from '@/features/su-kien/EventExportButtons'

const PATH = '/su-kien/danh-sach'

export const revalidate = 3600

export const metadata = buildMetadata({
  title: 'Danh sách sự kiện doanh nghiệp',
  description: 'Hội thảo, tập huấn, diễn đàn dành cho doanh nghiệp nhỏ và vừa; đăng ký tham dự trực tuyến.',
  path: PATH,
})

export default async function DnEventsPage() {
  const events = await getEvents()
  return (
    // ev-dn: phạm vi CSS chỉnh theo Figma màn Người dùng DNNVV (nút, cỡ chữ) – không ảnh hưởng trang khác.
    <div className="page-full ev-dn">
      {/* Điện thoại (Figma 767:4513): thanh "‹ Sự kiện" thay dải đầu trang. */}
      <MobileAppBar title="Sự kiện" backHref="/" />
      <PageHero
        title="Sự kiện doanh nghiệp"
        description="Hội thảo, tập huấn, diễn đàn dành cho doanh nghiệp nhỏ và vừa do Cổng thông tin doanh nghiệp tổ chức và đăng tải."
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Tin tức', path: '/tin-tuc' },
          { name: 'Sự kiện', path: PATH },
        ]}
        actions={<EventExportButtons events={events} />}
      />
      <div className="container">
        <DnEventList events={events} today={todayString()} />
      </div>
    </div>
  )
}
