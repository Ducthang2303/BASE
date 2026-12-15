/**
 * Route `/quan-ly-su-kien/the`: danh mục thẻ sự kiện (menu con của Quản lý sự kiện; noIndex, không vào sitemap vì là trang quản trị).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { TagList } from '@/features/su-kien/EventCatalogs'

export const metadata = buildMetadata({ title: 'Thẻ sự kiện', path: '/quan-ly-su-kien/the', noIndex: true })

export default function Page() {
  return <TagList />
}
