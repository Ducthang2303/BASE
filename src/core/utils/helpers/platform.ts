/**
 * Nơi DUY NHẤT trả lời "đang chạy trong app (Capacitor) hay trên web".
 * Component cần hành vi khác giữa app và web (tải file, mở link, ẩn builder...) gọi hàm ở đây,
 * không tự kiểm tra user agent hay window.Capacitor rải rác. Xem docs/mobile-app.md.
 *
 * Chỉ dùng phía client: trên server (SSR) luôn trả về web, nên đừng dùng để quyết định
 * nội dung render ban đầu (sẽ lệch hydrate). Muốn khác giao diện thì dùng CSS theo class
 * `is-native-app` trên <html> (gắn bởi NativeAppBridge) hoặc kiểm tra trong useEffect.
 */
import { Capacitor } from '@capacitor/core'

export type AppPlatform = 'web' | 'ios' | 'android'

/** true khi trang đang mở trong app iOS/Android (WebView của Capacitor). */
export function isNativeApp(): boolean {
  return typeof window !== 'undefined' && Capacitor.isNativePlatform()
}

/** 'ios' | 'android' trong app, 'web' trên trình duyệt và trên server. */
export function getPlatform(): AppPlatform {
  return isNativeApp() ? (Capacitor.getPlatform() as AppPlatform) : 'web'
}
