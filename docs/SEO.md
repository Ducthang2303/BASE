# Chuẩn SEO: yêu cầu và hiện trạng

Bảng đối chiếu các tiêu chí SEO với chỗ code đáp ứng.

Ký hiệu trạng thái: ✅ đã có · ⚠️ có nhưng còn thiếu hoặc lỗi · ❌ chưa có.

## 1. Thu thập (Crawl): Google tìm thấy trang

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| `robots.txt` | Báo cho bot biết được và không được thu thập đâu | ✅ | `src/app/robots.ts` | Cho phép `/`, chặn `/api`, trỏ tới sitemap |
| `sitemap.xml` | Liệt kê mọi URL cần index | ✅ | `src/app/sitemap.ts` | Route tĩnh khai báo trong `staticRoutes`, bài blog map từ `posts` |
| `lastModified` trong sitemap | Bot biết trang nào mới cập nhật để quay lại | ✅ | `src/app/sitemap.ts` | Route tĩnh: ngày khai báo tay trong `staticRoutes`. `/blog`: ngày mới nhất của các bài. Bài viết: `updatedAt ?? publishedAt` |
| Link nội bộ crawl được | Bot đi theo link để khám phá trang | ✅ | `components/layout/Nav.tsx`, `blog/page.tsx`, `not-found.tsx` | `next/link` render ra `<a href>` thật |
| Trang 404 không bị index | Tránh trang rác trong kết quả | ✅ | `src/app/not-found.tsx` | `buildMetadata({ noIndex: true })` và link điều hướng về các trang chính |

## 2. Hiển thị nội dung (Render): Google đọc được nội dung

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| Nội dung có sẵn trong HTML | Bot không phải chạy JS mới thấy chữ | ✅ | Mọi `page.tsx`, `layout.tsx` | Server Component, không có `'use client'` ở page và layout |
| Build sẵn HTML (SSG) | Trang tải nhanh, ổn định | ✅ | `blog/[slug]/page.tsx` | `generateStaticParams` |
| Thư viện UI không chặn nội dung | antd là client component | ✅ | `src/components/ui/` | antd chỉ dùng qua `components/ui`, nội dung chính viết bằng HTML thuần |
| CSS có ngay khi SSR, không bị nháy giao diện (FOUC) | Tránh giật layout | ✅ | `src/app/layout.tsx` | `AntdRegistry` trích CSS lúc SSR |

## 3. Metadata: phần hiện trên kết quả tìm kiếm

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| `<title>` riêng cho mỗi trang | Dòng tiêu đề xanh trên Google | ✅ | `lib/seo/metadata.ts`, `layout.tsx` | `buildMetadata({ title })` và template `%s \| Tên site` |
| `meta description` | Đoạn mô tả dưới tiêu đề | ✅ | `lib/seo/metadata.ts` | Tham số `description`, mặc định lấy `siteConfig.description` |
| Canonical URL | Chống trùng lặp nội dung giữa nhiều URL | ✅ | `lib/seo/metadata.ts` | `alternates.canonical` lấy từ `path` |
| URL tuyệt đối, đúng domain | Canonical, OG và sitemap phải là URL đầy đủ | ✅ | `config/site.ts`, `layout.tsx` | `siteConfig.url` đọc từ env `NEXT_PUBLIC_SITE_URL`, kết hợp `metadataBase` |
| `meta robots` | Điều khiển index hay noindex | ✅ | `lib/seo/metadata.ts` | Tham số `noIndex` |
| Metadata cho route động | Mỗi bài có title và description riêng | ✅ | `blog/[slug]/page.tsx` | `generateMetadata` trả về `buildMetadata(...)` |
| Ngôn ngữ trang | Google biết trang tiếng Việt | ✅ | `layout.tsx` | `<html lang="vi">`, OG `locale: vi_VN` |

## 4. Chia sẻ mạng xã hội

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| Open Graph (title, description, image, url) | Card hiển thị đẹp khi share Facebook hoặc Zalo | ✅ | `lib/seo/metadata.ts` | `openGraph`, ảnh 1200×630 |
| Twitter card | Card hiển thị khi share X/Twitter | ✅ | `lib/seo/metadata.ts` | `summary_large_image` |
| `og:type = article` cho bài viết | Mạng xã hội nhận đúng loại nội dung | ✅ | `lib/seo/metadata.ts`, `blog/[slug]/page.tsx` | `buildMetadata({ article })` sinh `og:type=article`, `article:published_time`, `modified_time`, `author` |
| Ảnh OG riêng cho từng bài | Card share hấp dẫn hơn | ✅ | `lib/data/posts.ts`, `lib/seo/schema.ts` | Trường `Post.image` (tùy chọn) dùng cho OG và JSON-LD `Article`; bỏ trống thì dùng `/og-default.jpg` |

## 5. Cấu trúc nội dung (On-page)

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| Đúng 1 `<h1>` mỗi trang | Xác định chủ đề chính của trang | ✅ | Mọi `page.tsx`, `not-found.tsx` | Viết bằng HTML thuần |
| Thứ bậc heading h1 → h2 | Cấu trúc nội dung rõ ràng | ✅ | `blog/page.tsx` | `<h2>` cho từng bài trong danh sách |
| Thẻ HTML ngữ nghĩa | Phân biệt nội dung chính với menu | ✅ | `layout.tsx`, `components/layout/*`, `blog/*` | `<header> <nav> <main> <article> <footer> <time dateTime>` |
| `<nav aria-label>` | Hỗ trợ khả năng truy cập (accessibility), tách vùng điều hướng | ✅ | `Nav.tsx`, `seo/Breadcrumb.tsx` | `aria-label` |
| Ảnh có `alt`, `width`, `height` | Google hiểu ảnh, tránh layout shift (CLS) | ✅ | `(marketing)/page.tsx` | `next/image` |
| URL thân thiện (thường, gạch ngang, không dấu) | Dễ đọc, chứa từ khóa | ✅ | `lib/utils/slugify.ts`, `lib/data/posts.ts` | `slugify(title)` |

## 6. Dữ liệu có cấu trúc (JSON-LD): rich result trên Google

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| `Organization` | Nhận diện thương hiệu và logo | ✅ | `layout.tsx`, `lib/seo/schema.ts` | `organizationSchema()` |
| `WebSite` | Thông tin chung của site | ✅ | `layout.tsx`, `lib/seo/schema.ts` | `websiteSchema()` |
| `BreadcrumbList` | Kết quả hiện `Trang chủ › Blog › ...` | ✅ | `components/seo/Breadcrumb.tsx` | UI và JSON-LD sinh từ cùng một mảng `items` |
| `Article` | Hiện tác giả và ngày đăng | ✅ | `blog/[slug]/page.tsx` | `articleSchema(post, path)` |
| Escape an toàn khi in JSON-LD | Chống XSS khi dữ liệu chứa `</script>` | ✅ | `components/seo/JsonLd.tsx:8` | `.replace(/</g, '\\u003c')`: HTML không chứa `<` thô, JSON parse lại vẫn đúng dữ liệu |

## 7. Hiệu năng (Core Web Vitals)

| Tiêu chí | Vì sao cần | TT | Ở đâu | Bằng gì |
|---|---|---|---|---|
| Font không chặn render | Giảm LCP và CLS | ✅ | `layout.tsx` | `next/font` Inter, `display: swap`, subset `vietnamese` |
| Ảnh tối ưu | Giảm LCP | ✅ | `(marketing)/page.tsx` | `next/image` (resize, lazy load) và `priority` cho ảnh đầu trang |
| HTML tĩnh | TTFB thấp | ✅ | Toàn bộ route | Server Component và SSG |

## Việc cần làm

Không còn hạng mục tồn đọng. Khi thêm hoặc sửa trang, làm theo checklist bên dưới.

## Checklist khi thêm trang mới

- [ ] Tạo `src/app/(marketing)/<duong-dan>/page.tsx` dạng Server Component, không có `'use client'`.
- [ ] Thêm `export const metadata = buildMetadata({ title, description, path })`. Route động thì dùng `generateMetadata`.
- [ ] Đặt đúng 1 `<h1>`, nội dung chính viết bằng HTML thuần.
- [ ] Thêm `{ path, lastModified }` vào `staticRoutes` trong `src/app/sitemap.ts` (sửa nội dung trang thì cập nhật `lastModified`). Route động thì map từ data.
- [ ] Trang chi tiết: thêm `<Breadcrumb>` và JSON-LD phù hợp (builder trong `lib/seo/schema.ts`).
- [ ] Ảnh dùng `next/image`, có đủ `alt`, `width`, `height`.
- [ ] URL tạo bằng `slugify`. Không hardcode domain.
