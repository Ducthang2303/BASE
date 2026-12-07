/**
 * Nơi DUY NHẤT đọc biến môi trường (process.env). Code khác import `env` từ đây.
 * - siteUrl: domain site (NEXT_PUBLIC_SITE_URL), dùng cho canonical, sitemap, JSON-LD.
 * - apiBaseUrl: gốc API backend (NEXT_PUBLIC_API_BASE_URL), baseURL của axiosClient (core/services/axios-client.ts).
 * Biến NEXT_PUBLIC_* được nhúng vào bundle lúc build: đổi giá trị phải build lại.
 */

export const env = {
  production: process.env.NODE_ENV === 'production',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:6001').replace(/\/+$/, ''),
}
