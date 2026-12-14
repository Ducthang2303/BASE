/**
 * Sinh /sitemap.xml cho Google.
 * - Trang tĩnh mới: thêm vào staticRoutes (kèm ngày sửa nội dung).
 * - Trang động (blog...): map từ dữ liệu như posts bên dưới.
 */

import type { MetadataRoute } from 'next'
import { posts } from '@/core/services/posts'
import { procedureDetails } from '@/core/services/procedures'
import { absoluteUrl } from '@/core/utils/helpers/seo-metadata'

// Thêm route tĩnh mới vào đây. Sửa nội dung trang thì cập nhật lastModified (YYYY-MM-DD).
const staticRoutes = [
  { path: '/', lastModified: '2026-12-04' },
  { path: '/about', lastModified: '2026-12-04' },
  { path: '/thu-tuc-hanh-chinh', lastModified: '2026-12-14' },
]

const postDate = (p: (typeof posts)[number]) => p.updatedAt ?? p.publishedAt

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map(({ path, lastModified }) => ({ url: absoluteUrl(path), lastModified })),
    ...procedureDetails.map((p) => ({ url: absoluteUrl(`/thu-tuc-hanh-chinh/${p.slug}`), lastModified: p.updatedAt })),
    // Trang danh sách blog đổi khi có bài mới/cập nhật -> lấy ngày mới nhất của các bài.
    { url: absoluteUrl('/blog'), lastModified: posts.map(postDate).sort().at(-1) },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: postDate(post),
    })),
  ]
}
