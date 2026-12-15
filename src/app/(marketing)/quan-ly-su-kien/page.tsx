/**
 * Route `/quan-ly-su-kien`: danh sách quản lý sự kiện của Biên tập viên (noIndex, không vào sitemap:
 * trang quản trị). Vào từ danh mục thả xuống "Tin tức" trên menu chính.
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { EventList } from '@/features/su-kien/EventList'

export const metadata = buildMetadata({ title: 'Quản lý sự kiện', path: '/quan-ly-su-kien', noIndex: true })

export default function EventListPage() {
  return <EventList />
}
