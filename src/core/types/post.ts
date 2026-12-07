/**
 * Kiểu dữ liệu bài viết blog (Post), dùng cho posts.ts, trang blog và JSON-LD Article.
 */

export type Post = {
  slug: string
  title: string
  description: string
  content: string[]
  author: string
  publishedAt: string
  updatedAt?: string
  /** Ảnh đại diện (OG + JSON-LD), vd "/images/abc.jpg". Bỏ trống thì dùng ảnh mặc định của site. */
  image?: string
}
