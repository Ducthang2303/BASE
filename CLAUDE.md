@AGENTS.md

# Quy ước bắt buộc

## Render
- Page và layout mặc định là **Server Component**. KHÔNG đặt `'use client'` cho page/layout.
- antd chỉ dùng qua `src/shared/components/ui/`:
  - Component đơn giản: thêm vào `src/shared/components/ui/antd.ts` (re-export, `'use client'`).
  - Component cần map props/JSX (vd Breadcrumb): viết wrapper riêng trong `shared/components/ui/`.
  - Form/UI dùng lại trước khi tự viết: `AppButton`, `AppInput`, `AppInputDate`, `AppSelect`, `AppTextarea`, `AppSearch`,
    `AppPagination`, `AppModal`, `ModalConfirm`, `AppTreeSelect`, `AppFilePreview` (xem README).
- Từ Server Component chỉ dùng component antd cấp cao (`Card`), không dùng `Card.Meta`.
- Nội dung chính (h1, đoạn văn, danh sách) viết bằng HTML thuần trong Server Component.

## ĐỌC TRƯỚC KHI CODE: bản đồ file
Trước khi sửa hay thêm code, đọc bảng này để biết thứ cần dùng đã có ở đâu; dùng lại, không viết trùng.
Mỗi file trong `src/` có comment đầu file giải thích chi tiết hơn.

### Route và khung app
| File | Dùng để làm gì |
|---|---|
| `src/app/layout.tsx` | Root layout: metadataBase, font, AntdRegistry + AntdProvider, Header/Footer, GlobalLoader, JSON-LD Organization/WebSite |
| `src/app/(marketing)/page.tsx` | Trang chủ `/` (mẫu trang tĩnh chuẩn SEO) |
| `src/app/(marketing)/about/page.tsx` | `/about`, mẫu ngắn nhất để copy khi thêm trang tĩnh |
| `src/app/(marketing)/blog/page.tsx` | `/blog`, danh sách bài viết |
| `src/app/(marketing)/blog/[slug]/page.tsx` | `/blog/[slug]`, mẫu trang chi tiết / route động (generateStaticParams, generateMetadata, Breadcrumb, JSON-LD) |
| `src/app/not-found.tsx` | Trang 404 (noIndex) |
| `src/app/sitemap.ts` | `/sitemap.xml`, thêm route tĩnh vào `staticRoutes` |
| `src/app/robots.ts` | `/robots.txt` |
| `src/proxy.ts` | Proxy Next 16 (middleware cũ): gọi `authGuard` cho route trong `config.matcher` |
| `src/layouts/header/Header.tsx`, `Nav.tsx` | Header (logo + menu từ `siteConfig.nav`) |
| `src/layouts/footer/Footer.tsx` | Footer |

### Cấu hình
| File | Dùng để làm gì |
|---|---|
| `src/config/env.ts` | Nơi DUY NHẤT đọc `process.env` (`siteUrl`, `apiBaseUrl`) |
| `src/styles/theme.ts` | Theme antd (màu chủ đạo, bo góc, font) |
| `src/styles/globals.css` | CSS toàn cục + class cho component App* |
| `src/shared/providers/AntdProvider.tsx` | ConfigProvider (theme, locale vi), dayjs locale vi, `<App>` cho `App.useApp()` |

### core: logic không có giao diện
| File | Dùng để làm gì |
|---|---|
| `src/core/constants/api-endpoints.ts` | `API`: MỌI path API, nhóm theo service backend |
| `src/core/constants/site.ts` | `siteConfig`: tên, mô tả, domain, ảnh OG, menu |
| `src/core/guard/auth-guard.ts` | Chặn route chưa đăng nhập → `/login?returnUrl=`; đã đăng nhập vào `/login` → `/` |
| `src/core/constants/http.ts` | `HTTP_STATUS`, `REQUEST_TIMEOUT`, `ERROR_MESSAGES` |
| `src/core/services/axios-client.ts` | `axiosClient` (class theo NKT): interceptor request/response, `handleError` → `ApiError`, toast 401/403, get/post/put/patch/delete/upload/download |
| `src/core/services/api.ts` | `api.getList / getDetail / saveOrUpdate / delete`: gọi API từ màn hình (chạy trên axiosClient), trả thẳng body |
| `src/core/services/notify.ts` | `notify.success/error/...`: toast antd gọi được ngoài component |
| `src/core/services/auth.ts` | `authService`: token (cookie), user (localStorage), `logout()` |
| `src/core/services/loader.ts` | `loaderService`: state "đang tải" dùng chung (mẫu cho state chung khác) |
| `src/core/services/posts.ts` | Dữ liệu blog mẫu + `getPost(slug)` |
| `src/core/types/api.ts` | `BaseResponse<T>`, `PagingDto<T>`, `PagingModel` |
| `src/core/types/post.ts` | Kiểu `Post` |
| `src/core/utils/constants/auth.ts` | `TOKEN_KEY`, `USER_KEY`, `REMEMBER_USERNAME_KEY`, `LOGIN_PATH` |
| `src/core/utils/helpers/jwt.ts` | `decodeJwt`, `isTokenExpired` |
| `src/core/utils/helpers/seo-metadata.ts` | `buildMetadata`, `absoluteUrl` |
| `src/core/utils/helpers/seo-schema.ts` | Builder JSON-LD: Organization, WebSite, BreadcrumbList, Article |
| `src/core/utils/helpers/slugify.ts` | `normalizeText` (bỏ dấu, tìm không dấu), `slugify` (tạo URL) |

### shared: component dùng chung
| File | Dùng để làm gì |
|---|---|
| `src/shared/components/ui/antd.ts` | Re-export antd cho Server Component (`Button`, `Card`, `Tag`) |
| `src/shared/components/ui/FormField.tsx` | Khung label + `*` bắt buộc + dòng lỗi cho các control |
| `src/shared/components/ui/AppButton.tsx` | Nút: `variant` = `<màu>-<kiểu>` (6 màu × 6 kiểu, vd `primary-outline`, `danger-soft`) + tên tắt; size xs–xl; icon trái/phải |
| `src/shared/components/ui/AppInput.tsx` | Ô nhập: text, password, link, money, phone, unit, action...; `clearable` |
| `src/shared/components/ui/AppInputDate.tsx` | Chọn ngày/tháng/năm/khoảng; giá trị là chuỗi `DD/MM/YYYY`... |
| `src/shared/components/ui/AppSelect.tsx` | Select: chọn nhiều, checkbox/icon/avatar, tìm không dấu, chọn tất cả |
| `src/shared/components/ui/AppTextarea.tsx` | Ô nhập nhiều dòng |
| `src/shared/components/ui/AppSearch.tsx` | Ô tìm kiếm: `onChange` khi gõ, `onSearch` khi Enter / xoá |
| `src/shared/components/ui/AppPagination.tsx` | Phân trang: tổng, số dòng/trang, đi đến trang |
| `src/shared/components/ui/AppModal.tsx` | Modal form: Hủy bỏ / Lưu nháp / Xác nhận |
| `src/shared/components/ui/ModalConfirm.tsx` | Hộp thoại xác nhận (xoá...) |
| `src/shared/components/ui/AppTreeSelect.tsx` | Cây phân cấp có tìm kiếm, chọn node, nút ⋮ |
| `src/shared/components/ui/AppFilePreview.tsx` | Xem trước PDF, tải file |
| `src/shared/components/ui/GlobalLoader.tsx` | Overlay loading toàn màn hình (đã gắn ở layout) |
| `src/shared/components/ui/Breadcrumb.tsx` | Wrapper client của Breadcrumb antd |
| `src/shared/components/seo/Breadcrumb.tsx` | Breadcrumb trang chi tiết: UI + JSON-LD BreadcrumbList |
| `src/shared/components/seo/JsonLd.tsx` | Thẻ `<script type="application/ld+json">` (đã escape XSS) |

Thêm, xoá hay đổi vai trò một file thì cập nhật bảng này cùng lúc.

## Gọi API
- Path API khai báo trong `API` (`core/constants/api-endpoints.ts`), không viết URL trong component/service.
- Luôn qua `api` (`core/services/api.ts`) hoặc `axiosClient` (`core/services/axios-client.ts`); không gọi `fetch`/`axios` thẳng
  (sẽ mất baseURL, token, loading, xử lý lỗi).
- Interceptor viết tập trung trong `setupInterceptors()` của `AxiosClient` (theo mẫu NKT portal-ui).
  Lỗi chung theo status (401, 403, 500...) xử lý trong `handleError()`, không lặp lại ở từng màn hình.
- Bắt lỗi ở màn hình: `catch (e) { notify.error((e as ApiError).message) }`. Request không muốn toast tự động:
  `{ skipErrorToast: true }`; không muốn overlay loading: `{ skipLoader: true }`.

## SEO cho mỗi page mới
- Metadata PHẢI qua `buildMetadata` (`src/core/utils/helpers/seo-metadata.ts`):
  `export const metadata = buildMetadata({ title, description, path })`
  hoặc `generateMetadata` trả về `buildMetadata(...)` với route động.
- Mỗi trang đúng **1 `<h1>`**.
- Thêm route tĩnh vào `staticRoutes` trong `src/app/sitemap.ts` (route động: map từ data).
- Trang chi tiết: có `<Breadcrumb>` (`shared/components/seo/Breadcrumb`) + JSON-LD phù hợp
  (`shared/components/seo/JsonLd` + builder trong `core/utils/helpers/seo-schema.ts`).
- Ảnh: `next/image`, luôn có `alt`, `width`, `height`.
- URL: chữ thường, gạch ngang, không dấu. Dùng `slugify` (`core/utils/helpers/slugify.ts`).
- Domain chỉ đọc từ `siteConfig.url` (env `NEXT_PUBLIC_SITE_URL`). Không hardcode domain.
- Env chỉ đọc trong `src/config/env.ts`.

## Comment và commit (BẮT BUỘC mỗi lần sửa code)
### Comment
- File mới: có comment đầu file (`/** ... */`, sau `'use client'` nếu có) nói file dùng để làm gì, dùng ở đâu, lưu ý gì.
- Mỗi chỗ sửa: comment giải thích **vì sao** sửa/viết như vậy (lý do, ràng buộc, lỗi đã gặp), không chỉ lặp lại code làm gì.
  Ví dụ: `// Đổi pageSize thì về trang 1: trang hiện tại có thể vượt quá số trang mới.`
- Component/hàm export: JSDoc mô tả props/tham số quan trọng, giá trị trả về, ví dụ dùng nếu không hiển nhiên.
- Sửa hành vi thì sửa luôn comment cũ liên quan; không để comment sai với code.
- Thêm/xoá/đổi vai trò file: cập nhật bảng "ĐỌC TRƯỚC KHI CODE" ở trên.

### Commit
- Chỉ commit khi được yêu cầu. Viết message bằng tiếng Việt, theo mẫu:
  ```
  <loại>(<phạm vi>): <tóm tắt ngắn, ≤ 72 ký tự>

  Vì sao: <vấn đề / yêu cầu dẫn tới thay đổi>
  Thay đổi:
  - <file hoặc nhóm file>: <sửa gì, vì sao>
  - ...
  Ảnh hưởng: <màn hình / API / hành vi nào đổi; có phá vỡ tương thích không>
  Kiểm tra: <đã chạy gì: npm run lint, npm run build, thử trên trình duyệt...>
  ```
  `<loại>`: feat (tính năng), fix (sửa lỗi), refactor (sắp xếp lại, không đổi hành vi), docs, style, chore.
- Mỗi commit một việc; không gộp sửa lỗi với refactor không liên quan.
- Trước khi commit: `npm run lint` và `npm run build` phải qua.

## Không thêm khi chưa được yêu cầu
dark mode, i18n, state management, CMS, database, analytics, test framework, Tailwind.

## Lưu ý kỹ thuật
- `cacheComponents` đang TẮT trong `next.config.ts`: AntdRegistry gọi `Math.random()` khi prerender.
- `overrides` ghim `@ant-design/cssinjs` một phiên bản để AntdRegistry và antd dùng chung context.

## Lệnh
- `npm run dev`: dev server
- `npm run build`: build production
- `npm run lint`: ESLint
