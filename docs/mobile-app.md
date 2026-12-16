# Mobile app (React Native + WebView)

Theo sơ đồ kiến trúc: **App Mobile là React Native** (thư mục `mobile/`, dựng bằng Expo). Phần lớn màn
làm native (điều hướng, Thủ tục hành chính, Thông báo, Eform Renderer RN, FCM/APNs). **3 màn là WebView**
mở trang của Cổng TTĐT tin tức (web Next.js ở thư mục gốc): trang chủ, tin tức, doanh nghiệp (người dùng chốt 15/12/2026).
Sửa code liên quan đến app hoặc 3 màn đó thì đọc file này trước. Sơ đồ kiến trúc gốc (khối "App Mobile"):
`docs/kien-truc/kien-truc-dich-vu-htttqg-ptdn.html`. Cấu trúc thư mục và quy ước code của app:
`mobile/CLAUDE.md`.

## Đã chốt

- **React Native, dựng bằng Expo** (SDK 58, Expo Router), nằm trong `mobile/` của repo này; có
  `package.json`, `tsconfig.json` riêng, không dùng chung build với Next.
- **3 màn WebView**: Trang chủ `/`, Tin tức `/tin-tuc` (gồm sự kiện), Doanh nghiệp `/ho-tro-doanh-nghiep` (chuyển hướng
  sang Hồ sơ doanh nghiệp). Giao diện điện thoại (vd Figma "MH - Hồ sơ doanh nghiệp") do web làm responsive, KHÔNG làm lại
  bằng native. Sửa 3 trang này trên web là app đổi theo, không phải nộp lại store.
- **Giao diện native**: gluestack-ui v5 + NativeWind v5 (Tailwind v4); cấu trúc `mobile/src/` chia giống web
  (config, core, shared, layouts, features, styles), xem `mobile/CLAUDE.md`.
- **Màn native**: Thủ tục (`/thu-tuc-hanh-chinh`), Hồ sơ của tôi, Tài khoản (`/login`), Thông báo.
  Hiện là khung tạm (`NativePlaceholder`), làm thật sau.
- **Bỏ Capacitor** (bản trước bọc cả web thành app): lệch kiến trúc, đã gỡ `ios/`, `android/`,
  `capacitor.config.ts`, plugin `@capacitor/*`. Footer, header, tab đáy web trong app nay do class `in-app` ẩn.

## Cách web và app nói chuyện

| Chiều | Cách | Dùng để |
|---|---|---|
| App → web | Script chạy trước khi trang tải (`injectedJavaScriptBeforeContentLoaded`) gắn class `in-app` lên `<html>` | CSS web ẩn header, menu, thanh tiêu đề trang con, tab đáy, footer (app có thanh tiêu đề và tab đáy native) |
| App → web | Đuôi user agent `CongDNNVVApp` | Server nhận biết request từ app nếu cần |
| Web → app | `window.ReactNativeWebView.postMessage(JSON)` qua `postToApp()` | `navigate` (mở màn native), `openExternal` (trình duyệt hệ thống), `route` (đổi trang: tiêu đề) |

- Hợp đồng tin nhắn: `src/core/constants/app-bridge.ts` (web) và bản chép `mobile/src/core/constants/app-bridge.ts` (app).
  **Sửa một bên thì sửa cả hai** (hai project build riêng nên không import chéo).
- Link tới màn native: `AppBridge` (web) chặn click ở pha capture, vì Next chuyển trang phía client
  (History API) nên WebView không thấy để tự chặn. Path khớp `NATIVE_ROUTES` → gửi `navigate`; app tra
  `nativeHrefFor()` ra route native, không có thì mở màn "Đang phát triển".
- Link ra ngoài domain → `openExternal`; app mở bằng trình duyệt hệ thống. Chuyển trang tải lại cả trang
  ra ngoài domain cũng bị chặn ở app (`onShouldStartLoadWithRequest`), iframe trong trang vẫn tải bình thường.

## File chính

| File | Vai trò |
|---|---|
| `mobile/src/app/_layout.tsx` | Stack gốc: nhóm tab + màn native mở chồng (Hồ sơ của tôi, Tài khoản, Thông báo, Đang phát triển) |
| `mobile/src/app/(tabs)/_layout.tsx` | Tab đáy native 5 mục (cùng mục với tab đáy web trên điện thoại) |
| `mobile/src/app/(tabs)/index.tsx`, `tin-tuc.tsx`, `ho-tro.tsx` | 3 màn WebView |
| `mobile/src/shared/components/ui/` | Component gluestack + App* (AppButton, AppSearch, AppSelect), SectionTitle, EmptyState |
| `mobile/src/layouts/header/AppHeader.tsx` | Header gradient navy chung mọi màn |
| `mobile/src/app/(tabs)/thu-tuc.tsx`, `them.tsx` | Tab native: Thủ tục (khung tạm), Thêm (danh sách màn native) |
| `mobile/src/shared/components/webview/PortalWebView.tsx` | WebView dùng chung: gắn `in-app`, nhận tin nhắn, nút ‹ / Back Android lùi trong WebView, kéo xuống tải lại, màn mất mạng |
| `mobile/src/shared/components/ui/NativePlaceholder.tsx` | Khung tạm cho màn native chưa làm |
| `mobile/src/core/constants/app-bridge.ts` | Bản chép hợp đồng + script gắn trang + bảng path web → route native |
| `mobile/src/config/env.ts` | `WEB_URL` (từ `mobile/.env`; Android tự đổi localhost → 10.0.2.2), màu thương hiệu |
| `mobile/.env` | `EXPO_PUBLIC_WEB_URL=http://localhost:3000` khi dev (commit); máy thật ghi đè bằng `mobile/.env.local` (không commit) |
| `mobile/.env.production` | `EXPO_PUBLIC_WEB_URL` của bản phát hành (commit; đang tạm `https://example.com`, thay bằng domain chính thức) |
| `src/core/constants/app-bridge.ts` | Hợp đồng phía web: `IN_APP_CLASS`, `APP_USER_AGENT`, `NATIVE_ROUTES`, kiểu tin nhắn |
| `src/core/utils/helpers/platform.ts` | `isInApp()`, `postToApp()`: nơi DUY NHẤT web phân biệt app/web |
| `src/shared/providers/AppBridge.tsx` | Gắn ở root layout: chặn link sang màn native / ra ngoài, báo app khi đổi trang |
| `src/styles/globals.css` (đầu file) | `.in-app ...`: ẩn khung web trong WebView |
| `src/shared/hooks/useIsTouch.ts`, `AppTooltip.tsx`, `WheelDatePicker.tsx`, chữ 16px ở `AntdProvider` | Thao tác cảm ứng cho web (dùng cả trên Safari/Chrome điện thoại lẫn trong WebView) |

## Chạy thử

1. Ở thư mục gốc: `npm run dev` (web, cổng 3000).
2. Ở `mobile/`: `npm install` (lần đầu), rồi `npx expo start` và bấm `i` (iOS simulator) / `a` (Android emulator),
   hoặc quét QR bằng Expo Go trên điện thoại thật.
   - `react-native-webview` có sẵn trong Expo Go nên chưa cần development build.
   - Lần đầu chạy trên simulator, Expo tự tải Expo Go (~150MB).
   - Địa chỉ web lấy từ `mobile/.env` (đã commit: `EXPO_PUBLIC_WEB_URL=http://localhost:3000`), pull về là chạy.
     Android emulator: app tự đổi `localhost` → `10.0.2.2` (máy tính nhìn từ emulator), không cần sửa.
     Điện thoại thật: tạo `mobile/.env.local` (không commit) ghi IP máy trong LAN, vd `http://192.168.1.10:3000`.
3. Bản phát hành: build bằng EAS (`npx eas-cli@latest build`), đổi `bundleIdentifier` / `package`
   (đang tạm `com.example.congdnnvv`) trong `mobile/app.json`. Địa chỉ web lấy từ `mobile/.env.production`
   (Expo tự nạp khi build production, NODE_ENV=production): thay `https://example.com` bằng domain chính thức,
   khớp `NEXT_PUBLIC_SITE_URL` của web.

### File env của app

| File | Khi nào dùng | Commit |
|---|---|---|
| `mobile/.env` | `npx expo start` (dev) | Có: chỉ là `http://localhost:3000` |
| `mobile/.env.production` | Build production (EAS build, `npx expo export`) | Có: domain công khai, không bí mật |
| `mobile/.env.local` | Ghi đè trên máy mình (vd IP LAN cho điện thoại thật) | Không (mobile/.gitignore bỏ qua `.env*.local`) |

Chỉ biến bắt đầu bằng `EXPO_PUBLIC_` mới vào được app, và bị nhúng thẳng vào bundle: KHÔNG đặt bí mật
(khoá API, mật khẩu) trong các file này. Gốc repo bỏ qua `.env*`; `.gitignore` có ngoại lệ cho 2 file trên.
Thứ tự ưu tiên khi build production (theo `@expo/env`): `.env.production.local` > `.env.local` > `.env.production` > `.env`;
build trên máy có `.env.local` thì file đó đè `.env.production`, build trên EAS thì không.

## Khác biệt web và app phải xử lý

Phía web (màn WebView, và web trên điện thoại nói chung):

| Thao tác | Trong WebView / điện thoại | Cách xử lý | Trạng thái |
|---|---|---|---|
| Khung web chồng khung app | Hai thanh tiêu đề, hai tab đáy, footer dài | Class `in-app` + CSS ẩn khung web | Đã làm |
| Link sang màn native / ra ngoài | Next chuyển trang trong WebView | `AppBridge` chặn, báo app | Đã làm |
| Tiêu đề, nút quay lại | Thanh tiêu đề native không biết trang đang xem | Web gửi `route`; app đặt tiêu đề, hiện nút ‹ khi WebView lùi được | Đã làm |
| Tự phóng to khi nhập | iOS phóng to trang khi chạm ô chữ < 16px | Chữ ô nhập 16px trên cảm ứng (AntdProvider, `touchInputFontSize`) | Đã làm |
| Chọn ngày | Lịch nổi antd bị bàn phím che | AppInputDate mở WheelDatePicker trên cảm ứng | Đã làm |
| Rê chuột | iOS nuốt lần chạm đầu nếu trang đổi khi "rê chuột" | AppTooltip; bảng `rowHoverable={!touch}` | Đã làm cho e-form |
| Kéo thả | Không chạy trên cảm ứng | Builder e-form ≤ 860px: nút "+", menu ⋮, xem trước phủ kín | Đã làm |
| Chọn ảnh / file | Ảnh điện thoại 2–5MB | `<input type=file>` có sẵn; FileInput thu nhỏ ảnh ≤ 1600px | Đã làm (web). App RN: khai báo quyền camera trong `app.json` khi dùng |
| Đăng nhập | WebView cần biết người dùng | App truyền token (header / cookie) cho WebView | Chưa làm (chưa có đăng nhập thật) |
| Tải file xuống | Bấm tải trong WebView không lưu được | App nhận tin nhắn tải file và lưu / chia sẻ bằng native | Chưa làm |

Phía app (native):

| Việc | Trạng thái |
|---|---|
| Tab đáy, điều hướng, 3 màn WebView, màn mất mạng, kéo xuống tải lại, Back Android, header chung | Đã làm |
| Nền giao diện native: gluestack-ui + NativeWind, AppButton / AppSearch / AppSelect / SectionTitle / EmptyState | Đã làm |
| Thủ tục hành chính, Hồ sơ của tôi, Tài khoản, Thông báo | Khung tạm |
| Eform Renderer (RN), thông báo đẩy FCM/APNs, đăng nhập + truyền token | Chưa làm |

## Quy tắc khi code

- Web phân biệt app/web **chỉ qua** `isInApp()` / `postToApp()` (`core/utils/helpers/platform.ts`).
  Hai hàm chỉ đúng phía client; giao diện khác trong app dùng CSS `.in-app ...` (đặt ở đầu globals.css),
  không rẽ nhánh lúc render (lệch hydrate).
- Thêm màn native mới mà web có link tới: thêm path vào `NATIVE_ROUTES` (web) và `nativeHrefFor` (app).
- Đổi hợp đồng tin nhắn: sửa cả `src/core/constants/app-bridge.ts` và `mobile/src/core/constants/app-bridge.ts`.
- Mỗi màn web mới: thử ở khổ điện thoại (375px); không dựa vào hover hay kéo thả.
- Tooltip dùng `AppTooltip`; bảng có link trong hàng đặt `rowHoverable={!touch}`; chọn ngày dùng `AppInputDate`;
  ô nhập giữ chữ ≥ 16px trên cảm ứng.
- Trong `mobile/`: theo `mobile/AGENTS.md` (Expo đổi API theo từng SDK, đọc docs đúng phiên bản; cài thư viện
  bằng `npx expo install`; không sửa `ios/`, `android/` bằng tay).

## Còn phải chốt

- `bundleIdentifier` / `package` chính thức (vd `vn.<don-vi>.congdnnvv`), domain web chính thức.
- Cách truyền token đăng nhập cho WebView (cookie dùng chung hay header), luồng đăng nhập SSO nếu có.
- Danh sách đầy đủ màn native và path web tương ứng.
