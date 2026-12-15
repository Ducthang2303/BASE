/**
 * Route `/quan-ly-su-kien/don-vi`: danh mục đơn vị tổ chức (menu con của Quản lý sự kiện; noIndex, không vào sitemap vì là trang quản trị).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { OrganizerList } from '@/features/su-kien/EventCatalogs'

export const metadata = buildMetadata({ title: 'Đơn vị tổ chức', path: '/quan-ly-su-kien/don-vi', noIndex: true })

export default function Page() {
  return <OrganizerList />
}
