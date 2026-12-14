# Base Code ReactJS — SSR chuẩn SEO

React 19 + TypeScript + Ant Design 5, chạy trên **React Router v7 framework mode** (SSR + prerender).
Kiến trúc và quy ước giống `portal-ui`. Khác biệt chính: server trả về HTML đầy đủ (h1, nội dung, meta, JSON-LD,
style antd) thay vì một `<div id="root">` rỗng, nên bot đọc được nội dung.

## Lệnh chạy

```bash
npm install
cp .env.example .env     # sửa giá trị cho môi trường của bạn
npm run dev              # http://localhost:3000 (HMR)
npm run typecheck
npm run lint
npm run build            # build/client (tĩnh + trang prerender) và build/server
npm start                # node server.js — PORT mặc định 3000
```

## Biến môi trường

| Biến | Mô tả | Mặc định |
|------|-------|----------|
| `VITE_SITE_URL` | URL gốc website, dùng cho canonical, Open Graph, sitemap. **Domain chỉ khai báo ở đây.** | `http://localhost:3000` |
| `VITE_SITE_NAME` | Tên site, hiển thị trong `<title>` dạng "{title} \| {tên site}" | `Base Code ReactJS` |
| `VITE_API_BASE_URL` | Base URL của API backend | `http://localhost:5000` |
| `VITE_NODE_ENV` | `production` thì robots.txt cho phép index; giá trị khác thì `Disallow: /` | `development` |
| `VITE_APP_VERSION` | Phiên bản hiển thị ở footer | `1.0.0` |
| `PORT` (runtime) | Port của `server.js` | `3000` |

> Biến `VITE_*` được **gắn vào bundle lúc build** (cả server lẫn client). Mỗi môi trường (staging, production)
> cần build riêng với `.env` tương ứng.

## Ánh xạ portal-ui → base code mới

| portal-ui | Base code mới | Ghi chú |
|---|---|---|
| `index.html` + `src/main.tsx` | `src/root.tsx` | `<html lang="vi">`, `Meta`, `Links`, `ConfigProvider` (vi_VN + theme), `LoadingProvider`, ErrorBoundary gốc |
| `src/App.tsx` | `src/root.tsx` | Bỏ chế độ bảo trì và Toast |
| `src/routes/Routes.tsx` | `src/routes.ts` | Cú pháp `route()` / `index()` của React Router v7 |
| — | `src/entry.server.tsx` | Chèn style antd vào `<head>` khi SSR |
| — | `server.js` | Server production (express + `@react-router/express`) |
| `api/axiosClient.ts` | `api/axiosClient.ts` | Vẫn singleton. Token chỉ gắn trong interceptor khi chạy ở client. Bỏ SSO/session |
| `api/apiService.ts` | `api/apiService.ts` | Chỉ giữ `apiGet` và `apiPost` |
| `api/constants.ts`, `api/index.ts` | Cùng tên | `API_ENDPOINTS`, export tập trung |
| — | `api/tin-tuc.api.ts` | Đang trả dữ liệu mẫu từ `shared/mock/tin-tuc.ts` |
| `config/env.ts`, `config/theme.ts` | Cùng tên | Thêm `SITE_URL`, `SITE_NAME`. Theme giữ `#006391`, font Roboto |
| `components/Layout/{Header,Footer,MasterLayout}` | `components/Layout/{Header,Sidebar,MasterLayout}` | Dùng `<header>`/`<aside>`/`<nav>`/`<main>`, menu bằng `<NavLink>`. Không có Footer, không kiểm tra đăng nhập |
| `components/common/ProtectedRoute`, `AppTable` | — | Không mang sang (ngoài phạm vi) |
| — | `components/common/AppBreadcrumb/` | Breadcrumb antd, link bằng `<Link>` |
| `shared/context/*`, `shared/hook/useLoading.ts` | Cùng tên | Giữ nguyên |
| `shared/utils/constants.ts` | `shared/utils/{constants,slugify,helper}.ts` | `slugify` bỏ dấu tiếng Việt kể cả đ/Đ. `formatNgay` cố định timeZone |
| — | `shared/seo/{meta,schema}.ts` | `buildMeta`, JSON-LD Organization/WebSite/BreadcrumbList/Article |
| `interfaces/*.interface.ts` | `interfaces/{common,tin-tuc}.interface.ts` | |
| `styles/{variables,global,fonts}.scss` | Cùng tên | Giữ biến màu, class `*-btn`, `global-status-*`, `loading-app` |
| `public/fonts/sf-pro-display` | `public/fonts/roboto` | SF Pro có giấy phép không cho tự phân phối. Roboto là Apache 2.0, có tiếng Việt |
| `pages/Error/Page404,Page500` | Cùng tên + `pages/Error/NotFoundRoute.tsx` | Route `*` trả 404 thật, có noindex |
| — | `pages/seo/{Sitemap,Robots}.ts` | Resource route `/sitemap.xml`, `/robots.txt` |
| `vite.config.ts` (alias `@`, port 3000) | `vite.config.ts` + `react-router.config.ts` | Plugin `reactRouter()` thay cho `@vitejs/plugin-react` |

## Ant Design khi SSR: chọn inline style

Theo tài liệu "Server Side Rendering" của antd 5 có hai cách: inline style qua `@ant-design/cssinjs`, hoặc xuất file
CSS tĩnh. Base code này chọn **inline style** vì:
- Không cần thêm package (`@ant-design/static-style-extract`) hay bước build CSS riêng.
- Chỉ chèn style của các component thực sự có trên trang. Theme lấy thẳng từ `config/theme.ts`, đổi theme không phải
  build lại CSS.

Cách làm (`src/entry.server.tsx`): `createCache()` → bọc `<ServerRouter>` bằng `<StyleProvider cache>` → đợi
`onAllReady` → `extractStyle(cache)` → chèn vào trước `</head>`. Trang prerender cũng đi qua bước này, nên HTML tĩnh
có sẵn style. Phía client, antd đọc lại cache có sẵn (`data-ant-cssinjs-cache-path`), nên không bị FOUC và không có
cảnh báo hydration.

Đánh đổi: response được trả sau khi render xong toàn bộ, không stream từng phần. Chấp nhận được với site nội dung.
Có thể đổi sang stream nếu TTFB của trang nặng thành vấn đề.

## Thêm một trang chuẩn SEO

1. Tạo `src/pages/ten-trang/TenTrang.tsx` (thêm `TenTrang.module.scss` nếu cần):
   ```tsx
   import React from 'react';
   import { Typography } from 'antd';
   import { buildMeta } from '@/shared/seo/meta';
   import type { Route } from './+types/TenTrang';

   const { Title } = Typography;

   export const loader = async () => ({ /* dữ liệu SEO lấy ở đây, không lấy trong useEffect */ });

   export const meta: Route.MetaFunction = () =>
     buildMeta({ title: 'Tên trang', description: 'Mô tả 120–160 ký tự', path: '/ten-trang' });

   const TenTrang: React.FC<Route.ComponentProps> = ({ loaderData }) => (
     <article>
       <Title level={1}>Tên trang</Title> {/* đúng 1 h1 */}
     </article>
   );

   export default TenTrang;
   ```
2. Khai báo trong `src/routes.ts`: `route('ten-trang', 'pages/ten-trang/TenTrang.tsx')`.
3. Thêm path vào `STATIC_ROUTES` (`shared/utils/constants.ts`) để có trong sitemap. Trang động thì bổ sung trong
   loader của `pages/seo/Sitemap.ts`.
4. Trang tĩnh: thêm path vào `prerender` trong `react-router.config.ts`.
5. Không tìm thấy dữ liệu: `throw data(null, { status: 404 })` trong loader.
6. Cần JSON-LD riêng: truyền `schemas: [buildArticleSchema(...), buildBreadcrumbSchema(...)]` vào `buildMeta`.
7. Nếu thêm vào menu: sửa `SIDEBAR_MENU` (hoặc `HEADER_LINKS`) trong `shared/utils/constants.ts`.

## Thay dữ liệu mẫu bằng API thật

`src/api/tin-tuc.api.ts` đã có sẵn chữ ký hàm. Chỉ cần thay thân hàm:

```ts
import { API_ENDPOINTS } from './constants';
import { apiGet } from './apiService';

export const getDanhSachTinTuc = async (): Promise<TinTuc[]> => {
  const response = await apiGet(API_ENDPOINTS.TIN_TUC.DANH_SACH);
  return response.data;
};

export const getChiTietTinTuc = async (slug: string): Promise<TinTuc | null> => {
  try {
    const response = await apiGet(`${API_ENDPOINTS.TIN_TUC.CHI_TIET}/${slug}`);
    return response.data ?? null;
  } catch (error) {
    if ((error as ApiError).status === 404) return null; // loader sẽ trả HTTP 404
    throw error;                                          // lỗi khác → Page500
  }
};
```

Sau đó xoá `src/shared/mock/tin-tuc.ts`. Lưu ý: loader chạy trên server nên `VITE_API_BASE_URL` phải truy cập được
**từ máy chủ Node**, không chỉ từ trình duyệt. Request từ server không có token (token chỉ gắn ở client); API dùng
cho SEO phải là API public.

## Ghi chú triển khai

- **Cần Node.js** (>= 20, đã kiểm tra trên 22) để chạy SSR. Không deploy thư mục `build/client` lên static hosting
  một mình được, vì `/tin-tuc/:slug`, `/sitemap.xml`, `/robots.txt` và trang 404 cần server.
- Chạy: `npm ci && npm run build && npm start` (hoặc chạy qua PM2 / Windows Service). Cần copy `build/`, `public/`,
  `server.js`, `package.json` và `node_modules` (production) lên máy chủ.
- `server.js` phục vụ `build/client` (asset có hash được cache 1 năm) và trả trang prerender ở
  `build/client/<path>/index.html` **không redirect** (`/gioi-thieu` không bị 301 sang `/gioi-thieu/`), còn lại
  chuyển cho SSR. Ta dùng server riêng thay cho `react-router-serve` vì `react-router-serve` luôn 301 các trang
  prerender, lệch với canonical.
- Không bật nén gzip trong `server.js`. Nên nén ở reverse proxy (nginx/IIS) phía trước.
- Mạng DMZ: không có tài nguyên CDN hay Google Fonts. Font Roboto tự host ở `public/fonts/roboto/`.
- `public/og-default.jpg` là ảnh placeholder 1200×630, cần thay bằng ảnh thật.
