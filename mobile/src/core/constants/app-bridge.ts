/**
 * Bản chép phía app của hợp đồng web ↔ app: `src/core/constants/app-bridge.ts` ở web (thư mục gốc repo).
 * SỬA MỘT BÊN THÌ SỬA CẢ HAI. Hai project build riêng (Next.js / Expo) nên không import chéo được.
 *
 * Ngoài phần chép, file này giữ phần riêng của app: script gắn vào trang và bảng path web → route native.
 */
import type { Href } from 'expo-router'

export const IN_APP_CLASS = 'in-app'
export const APP_USER_AGENT = 'CongDNNVVApp'
/** Tên biến mã nonce trên `window` khung chính (giải thích ở bản web). */
export const APP_NONCE_KEY = '__CONG_DNNVV_APP_NONCE__'

export type WebToAppMessage =
  | { type: 'navigate'; path: string }
  | { type: 'openExternal'; url: string }
  | { type: 'route'; path: string; title: string }

/**
 * Chạy trước khi trang tải (injectedJavaScriptBeforeContentLoaded): gắn class để CSS của web ẩn khung
 * web (header, tab đáy, footer) ngay từ đầu, không nháy. `true;` cuối: WebView iOS cần biểu thức trả về.
 */
export const buildInjectBeforeLoad = (nonce: string) =>
  `document.documentElement.classList.add('${IN_APP_CLASS}');` +
  // Không ghi đè / không liệt kê được: script khác trong trang khó đổi mã; iframe khác origin không đọc được.
  `Object.defineProperty(window, '${APP_NONCE_KEY}', { value: '${nonce}', writable: false, enumerable: false });` +
  ` true;`

/**
 * Mã ngẫu nhiên cho mỗi WebView. Ưu tiên crypto.getRandomValues (nếu runtime có); không có thì ghép
 * Math.random: mã chỉ cần iframe lạ không đoán được, iframe không quan sát được trạng thái PRNG của app.
 */
export function createNonce(): string {
  const bytes = new Uint8Array(16)
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
  if (c?.getRandomValues) c.getRandomValues(bytes)
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Path web (NATIVE_ROUTES phía web) → màn native của app. Web gửi `navigate` khi người dùng bấm link
 * tới các path này; path không có trong bảng thì mở màn "đang phát triển".
 */
const NATIVE_SCREENS: { prefix: string; href: Href }[] = [
  { prefix: '/thu-tuc-hanh-chinh', href: '/thu-tuc' },
  { prefix: '/ho-so-cua-toi', href: '/ho-so-cua-toi' },
  { prefix: '/login', href: '/tai-khoan' },
  { prefix: '/thong-bao', href: '/thong-bao' },
]

export function nativeHrefFor(path: string): Href | null {
  const bare = path.split('?')[0]
  const hit = NATIVE_SCREENS.find((s) => bare === s.prefix || bare.startsWith(`${s.prefix}/`))
  return hit?.href ?? null
}

/**
 * Đọc tin nhắn từ web; kiểm tra đủ kiểu từng trường, tin sai dạng thì bỏ (dữ liệu từ trang web là
 * dữ liệu không tin cậy: script khác trong trang cũng có thể postMessage).
 */
export function parseMessage(data: string, nonce: string): WebToAppMessage | null {
  let raw: unknown
  try {
    raw = JSON.parse(data)
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object') return null
  const m = raw as Record<string, unknown>
  // Thiếu / sai mã: tin từ iframe hoặc trang lạ, bỏ qua (xem APP_NONCE_KEY).
  if (m.nonce !== nonce) return null
  if (m.type === 'navigate' && typeof m.path === 'string' && m.path.startsWith('/')) return { type: 'navigate', path: m.path }
  if (m.type === 'openExternal' && typeof m.url === 'string') return { type: 'openExternal', url: m.url }
  if (m.type === 'route' && typeof m.path === 'string' && typeof m.title === 'string')
    return { type: 'route', path: m.path, title: m.title.slice(0, 120) }
  return null
}

/** Scheme được phép mở ra ngoài app; chặn scheme khác để trang không mở được app tuỳ ý trên máy. */
const EXTERNAL_SCHEMES = ['https:', 'http:', 'mailto:', 'tel:']

/** Mở link bằng ứng dụng hệ thống (trình duyệt, mail, gọi điện) nếu scheme nằm trong danh sách cho phép. */
export function safeExternalUrl(url: string): string | null {
  try {
    const u = new URL(url)
    return EXTERNAL_SCHEMES.includes(u.protocol) ? u.href : null
  } catch {
    return null
  }
}
