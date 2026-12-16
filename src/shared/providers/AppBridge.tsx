'use client'

/**
 * Nối web với app React Native (thư mục mobile/) khi trang chạy trong WebView; đặt một lần ở root layout.
 * Trên web (không có window.ReactNativeWebView) không làm gì.
 *
 * - Chặn link: tới màn app làm native (NATIVE_ROUTES) → báo app mở màn native; ra ngoài domain → báo app
 *   mở trình duyệt hệ thống. Phải chặn ở web vì Next chuyển trang phía client (History API), WebView
 *   không thấy để tự chặn như link thường.
 * - Báo app mỗi lần đổi trang (path + tiêu đề) để app đặt tiêu đề thanh điều hướng native.
 * Khung web (header, tab đáy, footer) do CSS `.in-app` ẩn, app gắn class trước khi trang vẽ.
 * Hợp đồng tin nhắn: core/constants/app-bridge.ts. Xem docs/mobile-app.md.
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { isNativeRoute } from '@/core/constants/app-bridge'
import { isInApp, postToApp } from '@/core/utils/helpers/platform'

/** Tiêu đề trang cho thanh điều hướng của app: ưu tiên <h1>, không có thì <title> bỏ đuôi tên site. */
function pageTitle(): string {
  const h1 = document.querySelector('h1')?.textContent?.trim()
  return h1 || document.title.split(' | ')[0]
}

export function AppBridge() {
  const pathname = usePathname()

  useEffect(() => {
    if (!isInApp()) return
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return
      const anchor = (event.target as Element | null)?.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download')) return
      const url = new URL(anchor.href, location.href)
      if (!url.protocol.startsWith('http')) return // tel:, mailto: để WebView/hệ điều hành xử lý
      if (url.origin !== location.origin) {
        event.preventDefault()
        postToApp({ type: 'openExternal', url: url.href })
      } else if (isNativeRoute(url.pathname)) {
        event.preventDefault()
        postToApp({ type: 'navigate', path: url.pathname + url.search })
      }
    }
    // Pha capture ở document: chạy trước onClick của next/link (React gắn ở phần tử gốc bên dưới),
    // nên preventDefault kịp chặn Link tự chuyển trang.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  useEffect(() => {
    if (!isInApp()) return
    // Đợi một nhịp: khi chuyển trang phía client, <h1>/<title> của trang mới gắn sau khi pathname đổi.
    const timer = setTimeout(() => postToApp({ type: 'route', path: pathname, title: pageTitle() }), 100)
    return () => clearTimeout(timer)
  }, [pathname])

  return null
}
