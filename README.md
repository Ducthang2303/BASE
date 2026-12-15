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
| `NEXT_PUBLIC_API_BASE_URL` | Gốc API backend cho `core/services/http-client.ts` | `http://localhost:6001` |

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
src/proxy.ts                  chạy core/guard/auth-guard cho route trong config.matcher
src/app/(marketing)/          các trang: /, /gioi-thieu, /tin-tuc, /tin-tuc/[slug], /bieu-mau, /bieu-mau/[id] (tên thư mục route và features: tiếng Việt không dấu, gạch ngang)
  thu-tuc-hanh-chinh/           page.tsx (danh sách) → [slug]/ (chi tiết) → [slug]/nop-ho-so/ (bước 1) → nop-ho-so/thanh-phan-ho-so/ (bước 2) → nop-ho-so/kiem-tra-ho-so/ (bước 3) → nop-ho-so/ket-qua/ (bước 4)
  ho-so-cua-toi/                page.tsx (tra cứu hồ sơ, dữ liệu mẫu)
src/app/layout.tsx            root layout: metadataBase, font, AntdRegistry, GlobalLoader, JSON-LD
src/app/sitemap.ts | robots.ts | not-found.tsx
src/config/env.ts             siteUrl, apiBaseUrl (đọc env)
src/styles/                   globals.css, theme.ts (antd theme)
src/core/constants/           api-endpoints.ts (mọi path API), site.ts (tên, mô tả, domain, OG, menu)
src/core/types/               api.ts (BaseResponse, PagingDto), post.ts, procedure.ts, e-form.ts
src/core/services/            http-client (fetch + interceptor), api, auth, loader, home, posts, procedures, e-form
src/core/interceptors/        auth (Bearer + 401 → logout), loader, response-normalize
src/core/guard/               auth-guard.ts (redirect /login)
src/core/utils/constants/     auth.ts (TOKEN_KEY, USER_KEY, LOGIN_PATH)
src/core/utils/helpers/       jwt, slugify, seo-metadata (buildMetadata), seo-schema (JSON-LD)
src/features/                 Client Component theo tính năng, tên thư mục trùng route: bieu-mau/, thu-tuc-hanh-chinh/ (form các bước nộp hồ sơ, tiến độ, lưu nháp), ho-so/ (hồ sơ của tôi), su-kien/, tin-tuc/...
src/layouts/                  header/ (Header, Nav), footer/
src/shared/components/ui/     cổng duy nhất dùng antd ('use client'), GlobalLoader
src/shared/components/seo/    JsonLd, Breadcrumb
src/shared/providers/         AntdProvider (ConfigProvider + vi_VN + theme)
```

## Component dùng chung (`src/shared/components/ui/`)
Bản React của shared/components bên quân huấn, dựng trên antd 6. Tất cả là client component, controlled
(`value` + `onChange(value)` nhận thẳng giá trị, không phải event), nên đặt được trong `<Form.Item>` của antd.
Control nhập liệu có chung `label`, `required`, `errorMessage` (qua `FormField`).

| Component | Bản quân huấn | Ghi chú |
|---|---|---|
| `AppButton` | app-button | `variant` = `<màu>` hoặc `<màu>-<kiểu>`. Màu: primary, secondary, danger, success, warning, info. Kiểu: (đặc), outline, soft, dashed, text, link. Vd `primary-outline`, `danger-soft`, `success-dashed`. Tên tắt: outline, dashed, text, link, ghost, secondary-danger, outline-danger. `size` xs–xl; `leadingIcon`/`trailingIcon` là ReactNode; `circle`, `shape="round"` |
| `AppInput` | app-input | `type`: text, password, email, number, search, tel, url, link, money, phone, unit, action; `clearable` |
| `AppInputDate` | app-input-date | `type`: datepicker, daterangepicker, monthpicker, yearpicker, yearrangepicker. Giá trị là chuỗi `DD/MM/YYYY`, `DD/MM/YYYY - DD/MM/YYYY`, `MM/YYYY`, `YYYY` |
| `AppSelect` | app-select | `multiple`, `variant` (default, icon-leading, avatar-leading, checkbox), `showSearch` (tìm không dấu), `showSelectAll` |
| `AppTextarea` | app-textarea | mặc định 4 dòng, tối đa 2000 ký tự |
| `AppSearch` | app-search | `onChange` khi gõ, `onSearch` khi Enter hoặc bấm x |
| `AppPagination` | app-pagination | `onChange(pageIndex, pageSize)`, đổi pageSize thì về trang 1 |
| `AppModal` | app-modal | nút Lưu nháp / Xác nhận chỉ hiện khi truyền `onSaveDraft` / `onSubmit`; `footer={null}` để ẩn footer |
| `ModalConfirm` | modal-confirm | `content` là ReactNode (in đậm bằng `<strong>`), `danger` cho thao tác xoá |
| `AppTreeSelect` | app-tree-select | cây có ô tìm (không dấu, tự mở nhánh), `onSelect`, `onAction` (nút ⋮) |
| `AppFilePreview` | app-file-preview | xem PDF trong iframe, tải xuống; truyền `loadFile: () => Promise<Blob>` |

```tsx
'use client'
const [ten, setTen] = useState('')
<AppInput label="Tên" required value={ten} onChange={setTen} errorMessage={ten ? '' : 'Vui lòng nhập tên'} />
<AppInputDate label="Từ ngày - đến ngày" type="daterangepicker" value={khoang} onChange={setKhoang} />
<AppSelect label="Đơn vị" multiple showSearch showSelectAll options={donVi} value={chon} onChange={setChon} />
```

## Gọi API
```ts
import { api } from '@/core/services/api'
import { API } from '@/core/constants/api-endpoints'
const res = await api.getList<PagingDto<DonVi>>(API.DANH_MUC.DON_VI.DANH_SACH, { page: 1, size: 20 })
```
Thứ tự interceptor: `responseNormalize → loader → auth → fetch`.
Status ngoài 2xx ném `HttpError`. 401 → `authService.logout()` → `/login?returnUrl=...`.
Token lưu ở cookie `APP_TOKEN_KEY` để `proxy.ts` đọc được.

## Thêm một trang chuẩn SEO

1. Copy `src/app/(marketing)/gioi-thieu/gioi-thieu-cuc/page.tsx` (trang con có PageHero + breadcrumb) thành `src/app/(marketing)/lien-he/page.tsx`, bỏ các khối không cần.
1. Copy `src/app/(marketing)/gioi-thieu/page.tsx` thành `src/app/(marketing)/lien-he/page.tsx`.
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
5. (Tuỳ chọn) Thêm vào menu trong `siteConfig.nav` (`src/core/constants/site.ts`).

### Trang chi tiết / route động
Copy `src/app/(marketing)/tin-tuc/[slug]/page.tsx`, trong đó đã có:
- `generateStaticParams`: prerender các slug.
- `generateMetadata`: gọi `buildMetadata({ title, description, path })`, gọi `notFound()` nếu không có dữ liệu.
- `<Breadcrumb items={[...]}>` từ `@/shared/components/seo/Breadcrumb`: vừa render UI vừa xuất JSON-LD BreadcrumbList.
- `<JsonLd data={articleSchema(...)} />`: nếu cần loại khác (Product, FAQ…), thêm builder vào `src/core/utils/helpers/seo-schema.ts`.

Nhớ map slug mới vào `src/app/sitemap.ts`.

### Dùng component antd
Server Component không import trực tiếp từ `antd`. Thay vào đó:
- Thêm tên component vào `src/shared/components/ui/antd.ts` rồi import từ `@/shared/components/ui/antd`.
- Nếu cần truyền JSX/hàm hoặc map props, viết wrapper `'use client'` riêng trong `src/shared/components/ui/`.

## Ghi chú kỹ thuật
- `next.config.ts`: đã tắt `cacheComponents` (create-next-app 16.5 bật sẵn). Khi bật, Next chặn
  `Math.random()` trong `createCache()` của `@ant-design/nextjs-registry` lúc prerender, khiến build lỗi.
- `package.json` → `overrides`: ghim `@ant-design/cssinjs` về **một** phiên bản. Nếu không ghim, registry và antd
  dùng hai bản cssinjs khác nhau, CSS không được trích khi SSR và gây FOUC. Khi nâng antd, đổi version này
  theo dependency `@ant-design/cssinjs` của antd.
- `public/og-default.jpg` là ảnh placeholder 1200×630, cần thay bằng ảnh thật.
