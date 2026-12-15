/**
 * Route `/quan-ly-su-kien/doanh-nghiep`: danh sách doanh nghiệp tham dự gộp qua các sự kiện (menu con của Quản lý sự kiện; noIndex, không vào sitemap vì là trang quản trị).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { CompanyList } from '@/features/su-kien/CompanyList'

export const metadata = buildMetadata({ title: 'Danh sách doanh nghiệp tham dự', path: '/quan-ly-su-kien/doanh-nghiep', noIndex: true })

export default function Page() {
  return <CompanyList />
}
