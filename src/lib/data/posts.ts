import { slugify } from '@/lib/utils/slugify'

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

// ponytail: dữ liệu mẫu local, thay bằng nguồn thật khi có CMS/API.
const raw: Omit<Post, 'slug'>[] = [
  {
    title: 'Hướng dẫn SEO cơ bản với Next.js',
    description: 'Những bước tối thiểu để một trang Next.js App Router được Google hiểu đúng.',
    content: [
      'Next.js App Router render Server Component mặc định, nên nội dung chính có sẵn trong HTML.',
      'Dùng Metadata API để khai báo title, description, canonical và Open Graph cho từng trang.',
      'Bổ sung sitemap.xml, robots.txt và JSON-LD để công cụ tìm kiếm thu thập dữ liệu hiệu quả.',
    ],
    author: 'Ban biên tập',
    publishedAt: '2026-11-01',
    updatedAt: '2026-11-20',
  },
  {
    title: 'Dùng Ant Design đúng cách trong Server Component',
    description: 'Tách antd vào client component để giữ page là Server Component mà không mất SSR.',
    content: [
      'Ant Design dùng CSS-in-JS và hook nên chỉ chạy ở client component.',
      'Bọc antd trong thư mục components/ui với chỉ thị use client, page vẫn là Server Component.',
      'AntdRegistry trích xuất CSS khi SSR để tránh hiện tượng FOUC.',
    ],
    author: 'Ban biên tập',
    publishedAt: '2026-11-15',
  },
]

export const posts: Post[] = raw.map((p) => ({ ...p, slug: slugify(p.title) }))

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug)
}
