/**
 * Nơi DUY NHẤT trả lời "trang đang chạy trong WebView của app React Native hay trên web",
 * và gửi tin nhắn cho app. Component cần hành vi khác trong app gọi hàm ở đây, không tự kiểm tra
 * user agent hay window.ReactNativeWebView rải rác. Hợp đồng tin nhắn: core/constants/app-bridge.ts.
 *
 * Chỉ dùng phía client: trên server (SSR) luôn trả về false, nên đừng dùng để quyết định nội dung
 * render ban đầu (sẽ lệch hydrate). Muốn khác giao diện thì dùng CSS theo class `.in-app` trên <html>
 * (app gắn trước khi trang vẽ) hoặc kiểm tra trong useEffect / trình xử lý sự kiện.
 */
import { APP_NONCE_KEY, IN_APP_CLASS, type WebToAppMessage } from '@/core/constants/app-bridge'

declare global {
  interface Window {
    /** Do react-native-webview tiêm vào trang; chỉ có trong app. */
    ReactNativeWebView?: { postMessage: (message: string) => void }
    /** Mã app gắn vào khung chính trước khi trang tải; xem APP_NONCE_KEY. */
    [APP_NONCE_KEY]?: string
  }
}

/** true khi trang đang mở trong WebView của app React Native. */
export function isInApp(): boolean {
  if (typeof window === 'undefined') return false
  return !!window.ReactNativeWebView || document.documentElement.classList.contains(IN_APP_CLASS)
}

/** Gửi tin nhắn cho app (kèm mã nonce app cấp, thiếu mã app bỏ qua); trên web không làm gì. */
export function postToApp(message: WebToAppMessage): void {
  if (typeof window === 'undefined') return
  window.ReactNativeWebView?.postMessage(JSON.stringify({ ...message, nonce: window[APP_NONCE_KEY] }))
}
