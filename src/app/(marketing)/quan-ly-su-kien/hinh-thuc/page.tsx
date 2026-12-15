/**
 * Route `/quan-ly-su-kien/hinh-thuc`: danh mục hình thức tổ chức (menu con của Quản lý sự kiện; noIndex, không vào sitemap vì là trang quản trị).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FormatList } from '@/features/su-kien/EventCatalogs'

export const metadata = buildMetadata({ title: 'Hình thức tổ chức', path: '/quan-ly-su-kien/hinh-thuc', noIndex: true })

export default function Page() {
  return <FormatList />
}
