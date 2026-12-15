'use client'

/**
 * Màn toàn trang trên điện thoại cho các bước sự kiện mà máy tính dùng popup (Figma mobile: "Quét mã QR check-in",
 * "Đăng ký thành công · Vé QR"): phủ kín màn hình (che cả thanh tab đáy), thanh trên "‹ tiêu đề" + Tìm kiếm + Chuông
 * như MobileAppBar, nút ‹ đóng màn. `useIsMobile` chọn popup hay màn này (≤ 860px, cùng mốc CSS).
 * Gắn vào body bằng portal để không bị khung trang/transform của thẻ cha cắt.
 */

import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { BellOutlined, LeftOutlined, SearchOutlined } from '@ant-design/icons'

const QUERY = '(max-width: 860px)'

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/** true khi màn hình ≤ 860px. Server luôn false (popup), các màn này chỉ mở sau thao tác nên không lệch lúc hydrate. */
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}

type Props = {
  title: string
  onBack: () => void
  /** dark: nền tối cho màn quét QR. */
  tone?: 'light' | 'dark'
  /** Thanh nút cố định đáy màn (vd "Tải vé" / "Sự kiện của tôi"). */
  footer?: React.ReactNode
  children: React.ReactNode
}

export function MobileScreen({ title, onBack, tone = 'light', footer, children }: Props) {
  // Khoá cuộn trang phía sau khi màn đang mở.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return createPortal(
    <div className={`m-screen is-${tone}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="mobile-appbar m-screen-bar">
        <button type="button" className="mobile-appbar-btn" aria-label="Quay lại" onClick={onBack}>
          <LeftOutlined />
        </button>
        <div className="mobile-appbar-title">
          <strong>{title}</strong>
        </div>
        <Link href="/tim-kiem" className="mobile-appbar-btn" aria-label="Tìm kiếm">
          <SearchOutlined />
        </Link>
        <span className="mobile-appbar-btn" aria-hidden="true">
          <BellOutlined />
        </span>
      </div>
      <div className="m-screen-body">{children}</div>
      {footer && <div className="m-screen-foot">{footer}</div>}
    </div>,
    document.body,
  )
}
