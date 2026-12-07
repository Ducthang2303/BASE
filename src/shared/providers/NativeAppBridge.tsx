'use client'

/**
 * Nối web với app Capacitor; đặt một lần ở root layout. Trên web không làm gì.
 * - Gắn class `is-native-app` + `platform-ios|android` lên <html> để CSS chỉnh riêng cho app
 *   (ẩn footer, đổi bảng thành thẻ...) mà không lệch hydrate.
 * - Nút Back của Android: quay lại trang trước; hết lịch sử mới thoát app
 *   (mặc định Capacitor thoát app ngay, người dùng mất trang đang xem).
 * - Bàn phím (plugin Keyboard, resize 'native' trong capacitor.config.ts): khung app co lại thay vì
 *   đẩy trang, nên phải tự cuộn ô đang nhập lên giữa phần còn thấy; bật lại thanh ‹ › Xong trên
 *   bàn phím iOS để chuyển ô / đóng bàn phím.
 * Xem docs/mobile-app.md cho các khác biệt web/app còn phải xử lý.
 */
import { useEffect } from 'react'
import { getPlatform, isNativeApp } from '@/core/utils/helpers/platform'

export function NativeAppBridge() {
  useEffect(() => {
    if (!isNativeApp()) return
    const root = document.documentElement
    const platformClass = `platform-${getPlatform()}`
    root.classList.add('is-native-app', platformClass)

    const removers: (() => void)[] = []
    let cancelled = false
    // Gỡ listener khi component unmount; nếu đã unmount trong lúc chờ import thì gỡ ngay.
    const keep = (handle: { remove: () => Promise<void> }) => {
      if (cancelled) void handle.remove()
      else removers.push(() => void handle.remove())
    }
    // Import động: plugin App chỉ cần trong app, không đưa vào bundle web.
    void import('@capacitor/app').then(async ({ App }) => {
      const handle = await App.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) window.history.back()
        else void App.exitApp()
      })
      keep(handle)
    })

    void import('@capacitor/keyboard').then(async ({ Keyboard }) => {
      if (getPlatform() === 'ios') void Keyboard.setAccessoryBarVisible({ isVisible: true })
      keep(
        await Keyboard.addListener('keyboardDidShow', () => {
          const el = document.activeElement
          if (el instanceof HTMLElement && el !== document.body) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }),
      )
    })

    return () => {
      cancelled = true
      removers.forEach((remove) => remove())
      root.classList.remove('is-native-app', platformClass)
    }
  }, [])

  return null
}
