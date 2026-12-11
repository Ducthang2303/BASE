# P3 — Hệ thống ứng dụng trên nền tảng di động (React Native + Expo)

Luật riêng của app (ngoài luật chung ở CLAUDE.md gốc repo, YCKT mục 1.3):

- **Không có backend, không có CSDL riêng.** Dữ liệu lấy từ API của P1 (`/api/v1/congdn`), P2 (`/api/v1/dnnvv`), P4 (`/api/v1/conghtx`) qua gateway. Thiếu API thì thêm vào service đó, không dựng service cho mobile.
- Gọi API chỉ qua `api` trong `src/api.ts`; token chỉ qua `src/auth.ts`. Không gọi `fetch` ở chỗ khác, không nối thẳng hệ thống bên ngoài.
- Trên máy chỉ lưu refresh token (SecureStore = Keychain/Keystore) và cache hiển thị. Không lưu lâu dài dữ liệu nghiệp vụ, mật khẩu, dữ liệu cá nhân nhạy cảm.
- Ngoài phạm vi dự án: push notification, camera quét mã, chạy ngoại tuyến. Không thêm thư viện cho các việc này.
- UI dùng component gốc (Native UI), không WebView hiển thị trang web.
- Địa chỉ máy chủ nằm ở biến `EXPO_PUBLIC_*` (`.env.example`), không hard-code.
- OAuth không chạy trên Expo Go: dùng development build (`npx expo run:android|ios`) với scheme `aedmobile`.
- Kiểm tra trước khi xong việc: `npm run typecheck` và `npx expo-doctor`.

---

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
