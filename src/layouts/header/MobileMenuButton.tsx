'use client'

/**
 * Nút ☰ đầu header trên điện thoại (Figma "Trang chủ - mobile"). Mở bottom sheet "Thêm" của MobileTabBar
 * (cùng danh sách mục menu) bằng sự kiện window OPEN_MOBILE_MENU, để Header vẫn là Server Component
 * và không phải kéo state của MobileTabBar lên.
 */

import { MenuOutlined } from '@ant-design/icons'

export const OPEN_MOBILE_MENU = 'open-mobile-menu'

export function MobileMenuButton() {
  return (
    <button
      type="button"
      className="header-icon header-menu-btn"
      aria-label="Mở menu"
      onClick={() => window.dispatchEvent(new Event(OPEN_MOBILE_MENU))}
    >
      <MenuOutlined />
    </button>
  )
}
