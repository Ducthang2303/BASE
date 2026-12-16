@AGENTS.md

# Quy ước bắt buộc

## Cấu trúc repo: 2 project, 1 repo
Repo chứa **2 project build riêng**, liên hệ với nhau qua URL và tin nhắn, KHÔNG import code của nhau:

```
BASE/
├── src/, public/, package.json ...   ← (1) WEB: Cổng TTĐT tin tức, Next.js (SSR). Toàn bộ quy ước bên dưới áp cho phần này.
│   ├── core/constants/app-bridge.ts        hợp đồng web ↔ app (class in-app, NATIVE_ROUTES, kiểu tin nhắn)
│   ├── core/utils/helpers/platform.ts      isInApp(), postToApp(): nơi DUY NHẤT web biết mình đang trong app
│   ├── shared/providers/AppBridge.tsx      chỉ chạy trong WebView: chặn link sang màn native, báo app đổi trang
│   └── styles/globals.css (đầu file)       .in-app ...: ẩn header / tab đáy / footer của web khi nằm trong app
├── mobile/                           ← (2) APP: React Native (Expo SDK 58, Expo Router, gluestack-ui v5 + NativeWind v5).
│   │                                       package.json, tsconfig, CLAUDE.md riêng. Cấu trúc src/ CHIA GIỐNG WEB:
│   ├── src/app/                            route mỏng: (tabs)/index, tin-tuc, ho-tro = WebView · thu-tuc, them = native
│   ├── src/config/env.ts                   WEB_URL (đọc EXPO_PUBLIC_WEB_URL), giống config/env.ts của web
│   ├── src/core/constants/app-bridge.ts    BẢN CHÉP hợp đồng (khớp src/core/constants/app-bridge.ts của web)
│   ├── src/core/{services,types,utils}/    dữ liệu, kiểu, hàm thuần (vd slugify.ts chép từ web)
│   ├── src/shared/components/ui/           gluestack + App* (AppButton, AppSearch, AppSelect...) cùng tên với web
│   ├── src/shared/components/webview/      PortalWebView: WebView mở trang web
│   ├── src/layouts/header/AppHeader.tsx    header navy chung
│   ├── src/features/<tinh-nang>/           màn theo tính năng, cùng tên thư mục với web (vd thu-tuc-hanh-chinh)
│   ├── src/styles/                         global.css (token NativeWind) + theme.ts, màu khớp --brand-* của web
│   ├── .env                                dev: http://localhost:3000 (commit; Android emulator tự đổi sang 10.0.2.2)
│   ├── .env.production                     phát hành: domain https của web (commit; đang tạm https://example.com)
│   └── .env.local                          (không commit) ghi đè trên máy mình, vd IP LAN khi chạy điện thoại thật
└── docs/mobile-app.md                ← chi tiết kiến trúc app, cách chạy, bảng khác biệt web/app
```

**Sơ đồ kiến trúc hệ thống** (nguồn sự thật, mở bằng trình duyệt): `docs/kien-truc/kien-truc-dich-vu-htttqg-ptdn.html`
("Kiến trúc dịch vụ HTTTQG PTDN"). Làm màn / tính năng mới thì đối chiếu khối tương ứng trong sơ đồ (web hay native, gọi
API nào); lệch sơ đồ thì hỏi người dùng trước, không tự quyết.

**Mối liên hệ web ↔ app** (theo sơ đồ kiến trúc, người dùng chốt 15/12/2026: App Mobile là React Native,
WebView CHỈ mở 3 màn của Cổng TTĐT tin tức):
- App KHÔNG chứa code Next.js. 3 màn **Trang chủ `/`, Tin tức `/tin-tuc`, Doanh nghiệp `/ho-tro-doanh-nghiep`**
  (chuyển hướng sang Hồ sơ doanh nghiệp) là WebView mở **web đang chạy** (dev: `npm run dev` ở gốc; phát hành: domain
  thật). Giao diện điện thoại của 3 màn này do WEB làm responsive theo Figma; KHÔNG làm lại bằng native. Sửa ở `src/`
  là app đổi theo, không phải sửa / nộp lại app. Web tắt thì 3 màn đó báo "Không kết nối được".
- Phần còn lại (Thủ tục hành chính / kê khai eform, nộp hồ sơ, Hồ sơ của tôi, Tài khoản / đăng nhập SSO, Thông báo,
  Eform Renderer RN, push FCM/APNs) làm **native trong `mobile/`**, gọi API qua API Gateway người dùng.
- App → web: trước khi trang tải, app gắn class `in-app` lên `<html>` (web ẩn khung của nó, app có tab đáy và thanh tiêu đề
  native) và thêm `CongDNNVVApp` vào user agent.
- Web → app: `postToApp()` gửi `navigate` (bấm link tới path trong `NATIVE_ROUTES` → app mở màn native),
  `openExternal` (link ra ngoài domain → trình duyệt hệ thống), `route` (đổi trang → app đặt tiêu đề, hiện nút ‹).
- Web vẫn chạy bình thường ngoài app: mọi thứ trên chỉ có hiệu lực khi có class `in-app` / `window.ReactNativeWebView`.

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

## Mobile app (React Native + WebView)
ĐỌC `docs/mobile-app.md` trước khi sửa bất cứ thứ gì liên quan đến app, 3 màn web nhúng, hoặc thêm màn hình mới.
- Làm việc trong `mobile/` thì theo `mobile/CLAUDE.md` + `mobile/AGENTS.md` (Expo đổi API theo từng SDK: đọc docs đúng
  phiên bản; cài thư viện bằng `npx expo install`; không sửa `mobile/ios`, `mobile/android` bằng tay). Không import file
  từ `src/` vào `mobile/` hay ngược lại.
- Đổi hợp đồng tin nhắn (tên class, kiểu tin nhắn, đường dẫn native): sửa CÙNG LÚC `src/core/constants/app-bridge.ts`
  và `mobile/src/core/constants/app-bridge.ts`. Thêm màn native mà web có link tới: thêm path vào `NATIVE_ROUTES`
  (khớp cả trang con) ở web, và `nativeHrefFor` ở app.
- Đổi path của 3 trang nhúng (`/`, `/tin-tuc`, `/ho-tro-doanh-nghiep`) phải sửa cả `mobile/src/app/(tabs)/` (+ redirect 308 ở web).
- Chỉ màn nào sơ đồ kiến trúc ghi native mới làm native trong `mobile/`; màn thuộc 3 màn WebView thì sửa ở web, kể cả
  khi có thiết kế Figma cho điện thoại.
- Giao diện khác trong app: CSS `.in-app ...` đặt ở ĐẦU globals.css; logic khác: `isInApp()` / `postToApp()` trong
  `core/utils/helpers/platform.ts`, chỉ gọi phía client (useEffect, sự kiện). Không rẽ nhánh lúc render (lệch hydrate).
- Mọi trang web phải chạy tốt ở khổ điện thoại (375px). Không dựa vào hover hay kéo thả cho thao tác chính.
- Tooltip dùng `AppTooltip`; bảng có link trong hàng đặt `rowHoverable={!touch}` (iOS nuốt lần chạm đầu nếu trang đổi khi "rê chuột").
- Chọn ngày dùng `AppInputDate`; ô nhập giữ chữ ≥ 16px trên cảm ứng (iOS tự phóng to trang nếu nhỏ hơn).

## Không thêm khi chưa được yêu cầu
dark mode, i18n, state management, CMS, database, analytics, test framework, Tailwind.

## Lưu ý kỹ thuật
- `cacheComponents` đang TẮT trong `next.config.ts`: AntdRegistry gọi `Math.random()` khi prerender.
- `overrides` ghim `@ant-design/cssinjs` một phiên bản để AntdRegistry và antd dùng chung context.

## Lệnh
- `npm run dev`: dev server
- `npm run build`: build production
- `npm run lint`: ESLint
- App (trong `mobile/`): `npm install` (lần đầu), `npx expo start` rồi bấm `i` (iOS simulator) / `a` (Android);
  web phải đang chạy `npm run dev`; địa chỉ web ở `mobile/.env` (localhost, Android emulator tự đổi sang 10.0.2.2;
  máy thật ghi IP LAN vào `mobile/.env.local`). Kiểm tra: `npx tsc --noEmit` trong `mobile/`.
