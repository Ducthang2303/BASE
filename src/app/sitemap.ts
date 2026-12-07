import type { MetadataRoute } from 'next'
import { posts } from '@/lib/data/posts'
import { absoluteUrl } from '@/lib/seo/metadata'

// Thêm route tĩnh mới vào đây. Sửa nội dung trang thì cập nhật lastModified (YYYY-MM-DD).
const staticRoutes = [
  { path: '/', lastModified: '2026-12-04' },
  { path: '/about', lastModified: '2026-12-04' },
]

const postDate = (p: (typeof posts)[number]) => p.updatedAt ?? p.publishedAt

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map(({ path, lastModified }) => ({ url: absoluteUrl(path), lastModified })),
    // Trang danh sách blog đổi khi có bài mới/cập nhật -> lấy ngày mới nhất của các bài.
    { url: absoluteUrl('/blog'), lastModified: posts.map(postDate).sort().at(-1) },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: postDate(post),
    })),
  ]
}
