/**
 * Sinh /sitemap.xml cho Google.
 * - Trang tĩnh mới: thêm vào staticRoutes (kèm ngày sửa nội dung).
 * - Trang động (tin tức, văn bản...): map từ dữ liệu như bên dưới.
 */

import type { MetadataRoute } from 'next'
import { getNewsList, NEWS_PATH } from '@/core/services/news'
import { getEvents } from '@/core/services/public-events'
import { getReports } from '@/core/services/event-reports'
import { procedureDetails } from '@/core/services/procedures'
import { getLegalDocs, toIsoDate } from '@/core/services/legal-docs'
import { absoluteUrl } from '@/core/utils/helpers/seo-metadata'

// Thêm route tĩnh mới vào đây. Sửa nội dung trang thì cập nhật lastModified (YYYY-MM-DD).
const staticRoutes = [
  { path: '/', lastModified: '2026-12-14' },
  { path: '/gioi-thieu', lastModified: '2026-12-14' },
  { path: '/gioi-thieu/gioi-thieu-cuc', lastModified: '2026-12-14' },
  { path: '/su-kien', lastModified: '2026-12-14' },
  { path: '/su-kien/danh-sach', lastModified: '2026-12-14' },
  { path: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep', lastModified: '2026-12-15' },
  { path: '/ho-tro-doanh-nghiep/ket-noi-doi-tac', lastModified: '2026-12-15' },
  { path: '/ho-tro-doanh-nghiep/chuong-trinh-ho-tro', lastModified: '2026-12-15' },
  { path: '/thu-tuc-hanh-chinh', lastModified: '2026-12-14' },
  { path: '/van-ban-phap-luat', lastModified: '2026-12-15' },
  { path: '/phan-anh-kien-nghi', lastModified: '2026-12-15' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, reports, legalDocs, news] = await Promise.all([getEvents(), getReports(), getLegalDocs(), getNewsList()])
  return [
    ...staticRoutes.map(({ path, lastModified }) => ({ url: absoluteUrl(path), lastModified })),
    ...legalDocs.map((d) => ({ url: absoluteUrl(`/van-ban-phap-luat/${d.slug}`), lastModified: toIsoDate(d.issuedAt) })),
    ...procedureDetails.map((p) => ({ url: absoluteUrl(`/thu-tuc-hanh-chinh/${p.slug}`), lastModified: p.updatedAt })),
    // Danh sách tin đổi khi có tin mới -> lấy ngày của tin mới nhất (news đã xếp mới nhất trước).
    { url: absoluteUrl(NEWS_PATH), lastModified: news[0]?.publishedAt },
    ...news.map((n) => ({ url: absoluteUrl(`${NEWS_PATH}/${n.slug}`), lastModified: n.publishedAt })),
    // Chi tiết sự kiện; /su-kien/cua-toi là trang riêng của tài khoản nên không đưa vào.
    // ponytail: chưa có ngày cập nhật trong dữ liệu sự kiện → không ghi lastModified.
    ...events.map((e) => ({ url: absoluteUrl(`/su-kien/${e.slug}`) })),
    ...reports.map((r) => ({ url: absoluteUrl(`/su-kien/tong-hop/${r.slug}`), lastModified: r.publishedAt.split('/').reverse().join('-') })),
  ]
}
