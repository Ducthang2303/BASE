@AGENTS.md

# Quy ước bắt buộc

## Render
- Page và layout mặc định là **Server Component**. KHÔNG đặt `'use client'` cho page/layout.
- antd chỉ dùng qua `src/components/ui/`:
  - Component đơn giản: thêm vào `src/components/ui/antd.ts` (re-export, `'use client'`).
  - Component cần map props/JSX (vd Breadcrumb): viết wrapper riêng trong `components/ui/`.
- Từ Server Component chỉ dùng component antd cấp cao (`Card`), không dùng `Card.Meta`.
- Nội dung chính (h1, đoạn văn, danh sách) viết bằng HTML thuần trong Server Component.

## SEO cho mỗi page mới
- Metadata PHẢI qua `buildMetadata` (`src/lib/seo/metadata.ts`):
  `export const metadata = buildMetadata({ title, description, path })`
  hoặc `generateMetadata` trả về `buildMetadata(...)` với route động.
- Mỗi trang đúng **1 `<h1>`**.
- Thêm route tĩnh vào `staticRoutes` trong `src/app/sitemap.ts` (route động: map từ data).
- Trang chi tiết: có `<Breadcrumb>` (`components/seo/Breadcrumb`) + JSON-LD phù hợp
  (`components/seo/JsonLd` + builder trong `lib/seo/schema.ts`).
- Ảnh: `next/image`, luôn có `alt`, `width`, `height`.
- URL: chữ thường, gạch ngang, không dấu. Dùng `slugify` (`lib/utils/slugify.ts`).
- Domain chỉ đọc từ `siteConfig.url` (env `NEXT_PUBLIC_SITE_URL`). Không hardcode domain.

## Không thêm khi chưa được yêu cầu
auth, dark mode, i18n, state management, CMS, database, analytics, test framework, Tailwind.

## Lưu ý kỹ thuật
- `cacheComponents` đang TẮT trong `next.config.ts`: AntdRegistry gọi `Math.random()` khi prerender.
- `overrides` ghim `@ant-design/cssinjs` một phiên bản để AntdRegistry và antd dùng chung context.

## Lệnh
- `npm run dev`: dev server
- `npm run build`: build production
- `npm run lint`: ESLint
