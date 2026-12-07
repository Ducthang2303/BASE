# basecode-nextjs

Base code Next.js 16 (App Router) + TypeScript + Ant Design 6, cấu trúc chuẩn SEO:
HTML render phía server, metadata, canonical, Open Graph, JSON-LD, sitemap và robots có sẵn.

## Phiên bản
next 16.5.0 · react 19.3.1 · antd 6.7.2 · @ant-design/nextjs-registry 1.3.0 · @ant-design/icons 6.3.4

**Tương thích antd và React 19:** antd 6 hỗ trợ React 19 chính thức (peer `react >=18`), nên **không cần**
`@ant-design/v5-patch-for-react-19` (gói đó chỉ dành cho antd 5).

## Biến môi trường
Copy `.env.example` thành `.env.local`:

| Biến | Ý nghĩa | Ví dụ |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Domain gốc, dùng cho `metadataBase`, canonical, sitemap, JSON-LD | `https://example.com` |

Nếu thiếu biến này, app dùng `http://localhost:3000`. Biến được nhúng lúc **build**, nên phải đặt trước khi chạy `npm run build`.

## Lệnh
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run start
npm run lint
```

## Cấu trúc
```
src/app/(marketing)/      các trang: /, /about, /blog, /blog/[slug]
src/app/layout.tsx        root layout: metadataBase, font, AntdRegistry, JSON-LD Organization + WebSite
src/app/sitemap.ts        sitemap.xml (route tĩnh + slug blog)
src/app/robots.ts         robots.txt
src/app/not-found.tsx     404
src/components/layout/    Header, Nav, Footer (server)
src/components/seo/       JsonLd, Breadcrumb (UI antd + BreadcrumbList JSON-LD)
src/components/ui/        cổng duy nhất dùng antd ('use client')
src/config/               site.ts (tên, mô tả, domain, OG), theme.ts (antd theme)
src/lib/seo/              metadata.ts (buildMetadata), schema.ts (JSON-LD builders)
src/lib/utils/slugify.ts  bỏ dấu tiếng Việt (kể cả đ/Đ)
src/lib/data/posts.ts     dữ liệu blog mẫu
src/providers/            AntdProvider (ConfigProvider + vi_VN + theme)
```

## Thêm một trang chuẩn SEO

### Trang tĩnh (ví dụ `/lien-he`)
1. Copy `src/app/(marketing)/about/page.tsx` thành `src/app/(marketing)/lien-he/page.tsx`.
2. Sửa metadata, luôn đi qua helper:
   ```ts
   export const metadata = buildMetadata({
     title: 'Liên hệ',
     description: 'Mô tả 120–160 ký tự.',
     path: '/lien-he',
   })
   ```
3. Giữ page là Server Component, có đúng 1 `<h1>`.
4. Thêm `'/lien-he'` vào `staticRoutes` trong `src/app/sitemap.ts`.
5. (Tuỳ chọn) Thêm vào menu trong `siteConfig.nav` (`src/config/site.ts`).

### Trang chi tiết / route động
Copy `src/app/(marketing)/blog/[slug]/page.tsx`, trong đó đã có:
- `generateStaticParams`: prerender các slug.
- `generateMetadata`: gọi `buildMetadata({ title, description, path })`, gọi `notFound()` nếu không có dữ liệu.
- `<Breadcrumb items={[...]}>` từ `@/components/seo/Breadcrumb`: vừa render UI vừa xuất JSON-LD BreadcrumbList.
- `<JsonLd data={articleSchema(...)} />`: nếu cần loại khác (Product, FAQ…), thêm builder vào `src/lib/seo/schema.ts`.

Nhớ map slug mới vào `src/app/sitemap.ts`.

### Dùng component antd
Server Component không import trực tiếp từ `antd`. Thay vào đó:
- Thêm tên component vào `src/components/ui/antd.ts` rồi import từ `@/components/ui/antd`.
- Nếu cần truyền JSX/hàm hoặc map props, viết wrapper `'use client'` riêng trong `src/components/ui/`.

## Ghi chú kỹ thuật
- `next.config.ts`: đã tắt `cacheComponents` (create-next-app 16.5 bật sẵn). Khi bật, Next chặn
  `Math.random()` trong `createCache()` của `@ant-design/nextjs-registry` lúc prerender, khiến build lỗi.
- `package.json` → `overrides`: ghim `@ant-design/cssinjs` về **một** phiên bản. Nếu không ghim, registry và antd
  dùng hai bản cssinjs khác nhau, CSS không được trích khi SSR và gây FOUC. Khi nâng antd, đổi version này
  theo dependency `@ant-design/cssinjs` của antd.
- `public/og-default.jpg` là ảnh placeholder 1200×630, cần thay bằng ảnh thật.
