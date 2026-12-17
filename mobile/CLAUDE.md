@AGENTS.md

# App Mobile (React Native, Expo) của Cổng DNNVV

Project React Native build riêng với web Next.js ở thư mục gốc repo. Đọc thêm `../CLAUDE.md` (mục "Cấu trúc repo")
và `../docs/mobile-app.md` trước khi sửa. Comment, commit theo quy ước của `../CLAUDE.md` (tiếng Việt, comment đầu
file, comment "vì sao", JSDoc cho component export).

## Công nghệ
- Expo SDK 58, Expo Router (route trong `src/app/`), TypeScript.
- Giao diện: **gluestack-ui v5** (component chép vào `src/shared/components/ui/`, sửa được) + **NativeWind v5**
  (Tailwind v4, viết style bằng `className`). Đây là ngoại lệ có chủ đích với dòng "không thêm Tailwind" của
  `../CLAUDE.md` (dòng đó áp cho web). Không thêm thư viện giao diện khác.
- Icon: `@expo/vector-icons` (Ionicons). Header gradient: `expo-linear-gradient`. WebView: `react-native-webview`.
- Cài thư viện bằng `npx expo install` (chọn đúng bản cho SDK). Thêm component gluestack:
  `npx gluestack-ui@latest add <tên> --use-npm --path src/shared/components/ui -y`.

## Cấu trúc thư mục (theo cấu trúc web, xem bảng đối chiếu)
```
mobile/
├── src/
│   ├── app/                         route (Expo Router), CHỈ ghép header + màn của feature, không chứa logic
│   │   ├── _layout.tsx              CSS toàn app, GluestackUIProvider, Stack gốc
│   │   ├── (tabs)/                  tab đáy: index (Trang chủ), tin-tuc, ho-tro (Doanh nghiệp) = WebView · thu-tuc, them = native
│   │   └── *.tsx                    màn mở chồng: tai-khoan, thong-bao, ho-so-cua-toi, dang-phat-trien
│   ├── config/env.ts                nơi DUY NHẤT đọc biến môi trường (WEB_URL)
│   ├── core/                        logic không có giao diện
│   │   ├── constants/app-bridge.ts  hợp đồng với web (bản chép) + kiểm tra tin nhắn + path web → route native
│   │   ├── services/                dữ liệu của màn native (mẫu, sau gọi API qua API Gateway)
│   │   ├── types/                   kiểu dữ liệu
│   │   └── utils/helpers/           hàm thuần, vd slugify.ts (normalizeText)
│   ├── shared/                      dùng chung giữa các feature
│   │   ├── components/ui/           gluestack (actionsheet, button, input, select, gluestack-ui-provider) +
│   │   │                            App* (AppButton, AppSearch, AppSelect), SectionTitle, EmptyState, NativePlaceholder
│   │   └── components/webview/      PortalWebView: WebView mở trang web đang chạy
│   ├── layouts/header/AppHeader.tsx header gradient navy chung mọi màn
│   ├── features/<tinh-nang>/        màn native theo tính năng, cùng tên thư mục với web (vd thu-tuc-hanh-chinh/)
│   └── styles/                      global.css (token NativeWind) + theme.ts (màu dùng trong code TS)
├── .env / .env.production / .env.local   địa chỉ web khi dev / phát hành / ghi đè trên máy (không commit)
├── app.json                         tên app, bundle id (tạm com.example.congdnnvv), scheme, plugin
├── babel.config.js, metro.config.js, postcss.config.mjs   cấu hình NativeWind v5 (xem lưu ý bên dưới)
└── package.json, tsconfig.json      riêng của app; alias `@/...` = `src/...`
```

| Web (`../src/`) | App (`src/`) | Ghi chú |
|---|---|---|
| `app/(marketing)/...` | `app/...` | Route mỏng, chỉ ghép layout + màn của feature |
| `config/env.ts` | `config/env.ts` | Nơi duy nhất đọc env |
| `core/constants`, `services`, `types`, `utils/helpers` | cùng tên | Logic không giao diện; `slugify.ts` chép từ web |
| `shared/components/ui/App*` (antd) | `shared/components/ui/App*` (gluestack) | Cùng tên, cùng vai trò, khác thư viện |
| `layouts/header` | `layouts/header` | Header |
| `features/<tinh-nang>` | `features/<tinh-nang>` | Cùng tên thư mục tiếng Việt |
| `styles/globals.css`, `theme.ts` | `styles/global.css`, `theme.ts` | Màu khớp `--brand-*` |

## Quan hệ với web
- Sơ đồ kiến trúc gốc: `../docs/kien-truc/kien-truc-dich-vu-htttqg-ptdn.html` (khối "App Mobile": React Native,
  WebView cho 3 màn). Màn nào web hay native thì theo sơ đồ này.
- **3 màn Trang chủ, Tin tức, Doanh nghiệp (tab Hỗ trợ DN)** là WebView (`PortalWebView`) mở trang của web đang chạy
  (`WEB_URL`), theo kiến trúc người dùng chốt 15/12/2026. App KHÔNG chứa code giao diện của web và KHÔNG làm lại 3 màn
  này bằng native, kể cả khi có Figma điện thoại (web làm responsive). Sửa nội dung 3 màn đó thì sửa ở `../src/`.
- Màn native: Thủ tục hành chính (kê khai eform, nộp hồ sơ), Hồ sơ của tôi, Tài khoản (SSO), Thông báo, Eform Renderer RN,
  push FCM/APNs (hiện nhiều màn là khung tạm).
- Hợp đồng web ↔ app: `src/core/constants/app-bridge.ts` là BẢN CHÉP của `../src/core/constants/app-bridge.ts`.
  Sửa một bên thì sửa cả hai. Không import file từ `../src` (hai project build riêng).
- Tin nhắn từ web là dữ liệu không tin cậy: chỉ nhận từ đúng origin của `WEB_URL` VÀ kèm đúng mã nonce mỗi WebView
  (gắn vào `window` khung chính, iframe không có; `APP_NONCE_KEY`), kiểm tra kiểu trong `parseMessage`,
  mở link ngoài qua `safeExternalUrl` (chỉ http, https, mailto, tel).

## Quy ước
- Style: `className` với token ở `src/styles/global.css` (`bg-brand`, `text-ink`, `text-body`, `text-sub`, `border-line`,
  `bg-page`, `bg-alert`, `bg-brand-soft`...). Không viết mã màu trực tiếp; cần màu trong code TS (icon) thì lấy
  `colors` ở `src/styles/theme.ts`. Đổi màu thì đổi cả `global.css`, `theme.ts` và `--brand-*` của web.
- Dùng `AppButton`, `AppSearch`, `AppSelect`, `SectionTitle`, `EmptyState` trước khi tự viết. Component gluestack gốc
  (button, input, select, actionsheet) chỉ dùng trực tiếp khi App* chưa đủ.
- Mỗi màn: `<AppHeader title onBack?>` ở đầu (navigator đã tắt header). Màn cần giữ tab đáy thì đặt trong stack của
  tab (thư mục `(tabs)/<tab>/` có `_layout.tsx` là Stack), không đặt ở Stack gốc.
- Ô nhập giữ chữ ≥ 16px (iOS tự phóng to nếu nhỏ hơn).
- Thêm màn native mà web có link tới: thêm route ở `src/app/`, thêm vào `nativeHrefFor` (`src/core/constants/app-bridge.ts`)
  và `NATIVE_ROUTES` ở web.
- Trước khi xong việc: `npx tsc --noEmit` trong thư mục này phải qua (lần đầu sau khi thêm route cần chạy
  `npx expo start` một lần để sinh lại kiểu route trong `.expo/types`).

## Lưu ý kỹ thuật (đã gặp)
- `babel.config.js` KHÔNG có `nativewind/babel`: với NativeWind v5 preset đó viết lại import react-native trong
  node_modules, expo-router lỗi "Cannot read property 'get' of undefined" khi mở app.
- `react-native-css` phải đúng bản `nativewind` yêu cầu (hiện `nativewind@5.0.0-rc.2` ↔ `react-native-css@4.0.0-rc.1`,
  ghim chính xác). `.npmrc` có `legacy-peer-deps=true` (gluestack cần) nên npm KHÔNG báo lệch: nâng `nativewind` thì xem
  `npm view nativewind@<bản> peerDependencies` rồi cài đúng `react-native-css`.
- NativeWind v5 đang RC, gluestack/NativeWind mới kiểm chứng tới SDK 57; app chạy được trên SDK 58 (đã thử iOS simulator).
- `package.json` ghim `lightningcss` 1.30.1 (overrides), theo hướng dẫn NativeWind v5.
- 2 chỗ `@ts-expect-error` trong `shared/components/ui/select/select-actionsheet.tsx`: kiểu mẫu gluestack chưa khớp
  React Native 0.88, chạy vẫn đúng.

## Chạy
- Web: `npm run dev` ở thư mục gốc. App: `npm install` (lần đầu), `npx expo start`, bấm `i` / `a`.
- Chạy được trong Expo Go (chưa cần development build).
- Địa chỉ web: `.env` (dev, `http://localhost:3000`), `.env.production` (build phát hành, Expo tự nạp khi
  NODE_ENV=production). Android emulator tự đổi localhost → 10.0.2.2 (`src/config/env.ts`).
  Điện thoại thật: tạo `.env.local` (không commit) ghi IP máy trong LAN.
- Chỉ biến `EXPO_PUBLIC_*` vào được app và bị nhúng vào bundle: không đặt bí mật trong các file env.
