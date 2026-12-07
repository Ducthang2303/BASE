import { type RouteConfig, index, route } from '@react-router/dev/routes';

// MasterLayout bọc mọi trang trong root.tsx
export default [
  // Resource routes (không có UI)
  route('sitemap.xml', 'pages/seo/Sitemap.ts'),
  route('robots.txt', 'pages/seo/Robots.ts'),

  // Trang public
  index('pages/trang-chu/TrangChu.tsx'),
  route('gioi-thieu', 'pages/gioi-thieu/GioiThieu.tsx'),
  route('tin-tuc', 'pages/tin-tuc/TinTuc.tsx'),
  route('tin-tuc/:slug', 'pages/tin-tuc/chi-tiet-tin-tuc/ChiTietTinTuc.tsx'),
  route('*', 'pages/Error/NotFoundRoute.tsx'),
] satisfies RouteConfig;
