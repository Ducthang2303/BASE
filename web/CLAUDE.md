# Base Code ReactJS (SSR, chuẩn SEO)

React 19 + TypeScript + Ant Design 5, React Router v7 framework mode (`appDirectory: "src"`, `ssr: true`).
Kiến trúc và quy ước kế thừa từ portal-ui, khác ở chỗ HTML render trên server.

## Lệnh
```bash
npm run dev        # Dev server (port 3000)
npm run build      # Build production (prerender /, /gioi-thieu, /tin-tuc)
npm start          # Chạy bản build bằng server.js (Node, PORT mặc định 3000)
npm run typecheck  # react-router typegen && tsc
npm run lint       # ESLint
```

## Cấu trúc chính
- `src/root.tsx`: `<html lang="vi">`, ConfigProvider (vi_VN + `config/theme.ts`), MasterLayout, ErrorBoundary gốc (Page404/Page500)
- `src/routes.ts`: khai báo route · `src/entry.server.tsx`: chèn style antd (`@ant-design/cssinjs` extractStyle) vào `<head>`
- `src/api/`: `axiosClient` (singleton), `apiGet`/`apiPost`, `API_ENDPOINTS`, `*.api.ts` theo module
- `src/shared/seo/`: `buildMeta`, builder JSON-LD · `src/pages/seo/`: `/sitemap.xml`, `/robots.txt`

## Quy ước (giống portal-ui)
- Page folder kebab-case, file component PascalCase, SCSS module `TenComponent.module.scss`
  dùng `const cx = classNames.bind(styles)`.
- Component: `const X: React.FC<Props> = () => {}`, `export default` cuối file.
  Thứ tự: State → Hooks → useEffect → Handlers → Render helpers → JSX.
- Đặt tên: `handle*`, `load*`, `fetchData`, `render*`, `get*`; state `ds*`, `modalVisible`, `selectedRecord`.
- Interface mỗi module 1 file `src/interfaces/*.interface.ts`. Hằng số UPPER_SNAKE_CASE trong `shared/utils/constants.ts`.
- Route path kebab-case tiếng Việt không dấu (dùng `slugify` trong `shared/utils/slugify.ts`).
- Import order: 1 React · 2 antd · 3 icons · 4 `@/components` · 5 `@/interfaces` · 6 `@/api` · 7 `@/shared/hook`
  · 8 `@/shared/utils` (+ `@/shared/seo`) · 9 classnames + styles · 10 toast. `import type { Route }` đặt cuối.
- Path alias `@` → `src/`.

## Quy tắc SEO (bắt buộc)
- Page public: dữ liệu cần cho SEO lấy trong `loader` (chạy trên server), KHÔNG lấy trong useEffect.
- Mỗi route module public export `meta` dùng `buildMeta({ title, description, path, image?, noIndex?, schemas? })`.
  `buildMeta` đã kèm JSON-LD Organization + WebSite (meta route con thay thế meta root, không gộp).
- Mỗi trang đúng 1 `<h1>` (`<Title level={1}>`). Ảnh có `alt`, `width`, `height`; dưới màn hình đầu thêm `loading="lazy"`.
- Điều hướng bằng `<Link>`/`<NavLink>` (thẻ `<a>` thật), không dùng onClick + navigate cho link nội dung.
- Trang mới: thêm vào `src/routes.ts`, thêm vào sitemap (`STATIC_ROUTES` hoặc loader của `pages/seo/Sitemap.ts`),
  trang tĩnh thì thêm vào `prerender` trong `react-router.config.ts`.
- Không tìm thấy dữ liệu: `throw data(null, { status: 404 })` trong loader → HTTP 404 + Page404 (noindex).
- Không truy cập `window`/`document`/`localStorage` ở top-level hoặc khi render: chỉ trong useEffect/handler
  hoặc sau khi kiểm tra `typeof window !== 'undefined'`.
- Ngày giờ hiển thị dùng `formatNgay` (cố định timeZone) để tránh hydration mismatch.
- KHÔNG import default export của một route module ở nơi khác (bị bọc `withComponentProps`, mất `children`).
  Component dùng chung (MasterLayout, Page404, Page500) không phải route module.

## Ràng buộc
- Mạng DMZ: không dùng CDN/Google Fonts; font tự host ở `public/fonts/` (Roboto).
- Domain chỉ khai báo qua `VITE_SITE_URL` (`src/config/env.ts`). Biến `VITE_*` được gắn lúc build.
- Không thêm: đăng nhập/SSO, phân quyền, Redux, Tailwind, test framework, Docker.
