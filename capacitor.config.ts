/**
 * Cấu hình Capacitor: bọc web Next.js thành app iOS/Android (xem docs/mobile-app.md).
 *
 * App KHÔNG đóng gói giao diện vào trong: WebView mở thẳng web đã deploy (`server.url`),
 * vì project dùng proxy.ts + route render trên server nên không export tĩnh được.
 * Sửa web là app đổi theo; chỉ phải nộp lại store khi đổi phần native (android/, ios/, plugin).
 *
 * - CAP_SERVER_URL: web mà app mở. Mặc định http://localhost:3000 để thử trên simulator iOS.
 *   Android emulator không thấy localhost của máy → dùng http://10.0.2.2:3000.
 *   Bản phát hành: domain thật, https.
 * - File này do CLI Capacitor đọc (ngoài src/), nên đọc process.env ở đây thay vì src/config/env.ts.
 * - Sau khi sửa file này: `npm run cap:sync` để chép cấu hình sang android/ và ios/.
 */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { CapacitorConfig } from '@capacitor/cli'
// Chỉ import kiểu: CLI nạp file này trong Node, import giá trị enum của plugin (gói ESM) dễ lỗi.
import type { KeyboardResize } from '@capacitor/keyboard'

const serverUrl = (process.env.CAP_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')

// Trang mất mạng được mở từ bộ nhớ của app (không phải từ web), nên không biết địa chỉ web để
// "Thử lại". Ghi địa chỉ ra file cho offline.html đọc; CLI chạy file này mỗi lần sync nên luôn khớp.
// Dùng process.cwd() (gốc project khi chạy qua npm script) vì CLI có thể nạp file này dạng CommonJS,
// nơi import.meta không dùng được.
writeFileSync(
  resolve(process.cwd(), 'mobile/www/server-url.js'),
  `// File sinh tự động bởi capacitor.config.ts, đừng sửa tay.\nwindow.CAP_SERVER_URL = ${JSON.stringify(serverUrl)}\n`,
)

const config: CapacitorConfig = {
  // Định danh app trên store, đổi một lần trước khi phát hành (sau đó không đổi được).
  appId: 'com.example.portal',
  appName: 'BaseCode NextJS',
  // Bắt buộc có thư mục web cục bộ; ở đây chỉ chứa trang báo mất mạng (errorPath).
  webDir: 'mobile/www',
  server: {
    url: serverUrl,
    // http chỉ dùng khi phát triển (localhost); bản phát hành phải là https.
    cleartext: serverUrl.startsWith('http://'),
    // Không tải được web (mất mạng, server lỗi) → hiện trang này thay vì màn hình trắng.
    errorPath: 'offline.html',
  },
  ios: {
    // Không để iOS tự chừa tai thỏ ('always' chỉ chừa lúc chưa cuộn, cuộn lên nội dung đè thanh
    // trạng thái). Web tự chừa bằng viewport-fit=cover + env(safe-area-inset-*) (globals.css).
    contentInset: 'never',
  },
  plugins: {
    Keyboard: {
      // Bàn phím mở thì co cả WebView lại (plugin @capacitor/keyboard). Không có plugin, iOS đẩy cả
      // trang lên: dải che thanh trạng thái (position: fixed) trôi theo, chữ lộ ra sau giờ/pin.
      resize: 'native' as KeyboardResize,
    },
  },
}

export default config
