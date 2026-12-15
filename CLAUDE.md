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
BẮT BUỘC đọc [docs/file-map.md](docs/file-map.md) trước khi sửa hay thêm code: bảng file nào làm gì
(route, cấu hình, core, shared, features), để dùng lại thứ đã có, không viết trùng.
Thêm, xoá hay đổi vai trò một file thì cập nhật `docs/file-map.md` cùng lúc.

## Đặt tên thư mục
- Thư mục route (`src/app/(marketing)/...`) và thư mục tính năng (`src/features/...`): tiếng Việt không dấu,
  chữ thường, gạch ngang. Thư mục features trùng tên route chính của nó (`/tin-tuc` → `features/tin-tuc`).
- `core`, `shared`, `layouts`, `config`, `styles` và tên file component (PascalCase) giữ tiếng Anh.
- Đổi tên route đã public: thêm chuyển hướng 308 trong `redirects()` của `next.config.ts`, không giữ page rỗng.

## Gọi API
- Path API khai báo trong `API` (`core/constants/api-endpoints.ts`), không viết URL trong component/service.
- Luôn qua `api` (`core/services/api.ts`) hoặc `request()` (`core/services/http-client.ts`), không gọi `fetch` thẳng.
- Interceptor mới: viết `HttpInterceptorFn` trong `core/interceptors/`, thêm vào mảng `interceptors` trong `core/services/http-client.ts`.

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
- Thêm/xoá/đổi vai trò file: cập nhật `docs/file-map.md`.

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

## Mobile app (Capacitor)
ĐỌC `docs/mobile-app.md` trước khi sửa bất cứ thứ gì liên quan đến app hoặc thêm màn hình mới.
- App iOS/Android dùng lại giao diện web: WebView mở web đã deploy (`server.url`), không export tĩnh.
  Mọi trang phải chạy tốt ở khổ điện thoại (375px) vì app hiển thị chính trang đó.
- Không dựa vào hover hay kéo thả cho thao tác chính: trong app không có chuột, kéo thả HTML5 không chạy trên cảm ứng.
- Phân biệt app/web chỉ qua `core/utils/helpers/platform.ts`; giao diện khác trong app dùng CSS `.is-native-app`
  (không rẽ nhánh lúc render, tránh lệch hydrate). Tính năng native gom một lớp, component không import plugin trực tiếp.
- Bảng "Khác biệt web và app" trong `docs/mobile-app.md`: xử lý xong mục nào thì cập nhật cột Trạng thái.
- Tooltip dùng `AppTooltip`; bảng có link trong hàng đặt `rowHoverable={!touch}` (iOS nuốt lần chạm đầu nếu trang đổi khi "rê chuột").
- Chọn ngày dùng `AppInputDate`; ô nhập giữ chữ ≥ 16px trên cảm ứng (iOS tự phóng to trang nếu nhỏ hơn).
- Sửa `capacitor.config.ts` hoặc cài plugin Capacitor: chạy `npm run cap:sync`.

## Không thêm khi chưa được yêu cầu
dark mode, i18n, state management, CMS, database, analytics, test framework, Tailwind.

## Lưu ý kỹ thuật
- `cacheComponents` đang TẮT trong `next.config.ts`: AntdRegistry gọi `Math.random()` khi prerender.
- `overrides` ghim `@ant-design/cssinjs` một phiên bản để AntdRegistry và antd dùng chung context.

## Lệnh
- `npm run dev`: dev server
- `npm run build`: build production
- `npm run lint`: ESLint
- `npm run cap:sync`: chép cấu hình + plugin sang `android/`, `ios/` (đặt `CAP_SERVER_URL` để đổi web app mở)
- `npm run cap:ios` / `npm run cap:android`: mở project native bằng Xcode / Android Studio
