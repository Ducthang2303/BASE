/**
 * Thông tin site: tên, mô tả, domain, ảnh OG mặc định, locale, menu chính (nav).
 * Dùng cho metadata SEO, JSON-LD, Header/Nav/Footer, trang 404.
 */

import { env } from '@/config/env'

// Domain chỉ đọc qua siteConfig.url (env NEXT_PUBLIC_SITE_URL, xem config/env.ts).
export const siteConfig = {
  name: 'BaseCode NextJS',
  description: 'Base code Next.js + Ant Design chuẩn SEO, render phía server, sẵn sàng mở rộng.',
  url: env.siteUrl,
  ogImage: '/og-default.jpg',
  locale: 'vi_VN',
  nav: [
    { href: '/', label: 'Trang chủ' },
    { href: '/about', label: 'Giới thiệu' },
    { href: '/blog', label: 'Blog' },
    { href: '/e-form', label: 'E-form' },
  ],
}
