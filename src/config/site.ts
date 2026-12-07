// Domain chỉ khai báo tại đây (đọc từ env).
export const siteConfig = {
  name: 'BaseCode NextJS',
  description: 'Base code Next.js + Ant Design chuẩn SEO, render phía server, sẵn sàng mở rộng.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  ogImage: '/og-default.jpg',
  locale: 'vi_VN',
  nav: [
    { href: '/', label: 'Trang chủ' },
    { href: '/about', label: 'Giới thiệu' },
    { href: '/blog', label: 'Blog' },
  ],
}
