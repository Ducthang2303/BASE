/**
 * Hợp đồng giữa web (Cổng TTĐT tin tức) và app React Native (thư mục mobile/) khi web chạy trong WebView.
 * App nhúng 3 màn bằng WebView (trang chủ, tin tức, hỗ trợ doanh nghiệp); phần còn lại app làm native.
 *
 * - App chạy script trước khi trang tải: gắn class `IN_APP_CLASS` lên <html> (CSS ẩn khung web:
 *   header, menu, tab đáy, footer) và thêm `APP_USER_AGENT` vào user agent.
 * - Web gửi tin nhắn cho app qua `window.ReactNativeWebView.postMessage(JSON.stringify(msg))`.
 *
 * SỬA FILE NÀY THÌ SỬA CÙNG LÚC `mobile/src/core/constants/app-bridge.ts` (bản chép của app). Xem docs/mobile-app.md.
 */

/** Class app gắn lên <html> trước khi trang vẽ (không lệch hydrate vì không do React render). */
export const IN_APP_CLASS = 'in-app'

/** Đuôi user agent của WebView trong app; server có thể dùng để nhận biết (vd đổi layout). */
export const APP_USER_AGENT = 'CongDNNVVApp'

/**
 * Tên biến app gắn vào `window` của KHUNG CHÍNH (không vào iframe): mã ngẫu nhiên mỗi lần mở WebView.
 * Mọi tin nhắn web gửi app phải kèm `nonce` này. Lý do: trên Android `ReactNativeWebView.postMessage` có ở mọi
 * khung, kể cả iframe bên thứ ba trong bài viết (video, bản đồ), và app chỉ thấy URL khung chính, nên không
 * phân biệt được ai gửi. iframe khác origin không đọc được `window` của khung chính nên không có mã.
 */
export const APP_NONCE_KEY = '__CONG_DNNVV_APP_NONCE__'

/**
 * Đường dẫn app làm màn native: bấm link tới đây trong WebView thì web không tự chuyển trang
 * mà báo app mở màn native tương ứng (khớp prefix: `/thu-tuc-hanh-chinh/abc` cũng tính).
 */
export const NATIVE_ROUTES = [
  '/thu-tuc-hanh-chinh',
  '/ho-so-cua-toi',
  '/login',
  '/thong-bao',
] as const

/** Tin nhắn web gửi app. */
export type WebToAppMessage =
  /** Mở màn native (path thuộc NATIVE_ROUTES). */
  | { type: 'navigate'; path: string }
  /** Link ra ngoài domain: app mở bằng trình duyệt hệ thống. */
  | { type: 'openExternal'; url: string }
  /** Web vừa đổi trang (kể cả chuyển trang phía client): app cập nhật tiêu đề, nút quay lại. */
  | { type: 'route'; path: string; title: string }

/** true nếu path do app làm native. */
export function isNativeRoute(path: string): boolean {
  return NATIVE_ROUTES.some((route) => path === route || path.startsWith(`${route}/`))
}
