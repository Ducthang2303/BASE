'use client'

/**
 * Hai tab "Tất cả sự kiện (n)" / "Sự kiện của tôi (n)" đầu cột phải ở /su-kien/danh-sach và /su-kien/cua-toi.
 * Là link giữa 2 trang (không phải tab trong trang) để mỗi màn có URL riêng; số "của tôi" đọc từ đăng ký nên cần client.
 */

import Link from 'next/link'
import { useRegistrations } from '@/features/su-kien/useRegistrations'

export function EventTabs({ current, total }: { current: 'all' | 'mine'; total: number }) {
  const mine = useRegistrations().length
  const tabs = [
    { key: 'all', href: '/su-kien/danh-sach', label: `Tất cả sự kiện (${total})`, short: 'Tất cả sự kiện' },
    { key: 'mine', href: '/su-kien/cua-toi', label: `Sự kiện của tôi (${mine})`, short: `Của tôi (${mine})` },
  ]
  return (
    <nav className="dn-tabs" aria-label="Danh sách sự kiện">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={`dn-tab${current === t.key ? ' is-active' : ''}`}
          aria-current={current === t.key ? 'page' : undefined}
        >
          {/* Điện thoại (Figma 767:4513): ô chọn 2 nửa, chữ ngắn. CSS ẩn/hiện theo khổ màn hình. */}
          <span className="dn-tab-long">{t.label}</span>
          <span className="dn-tab-short">{t.short}</span>
        </Link>
      ))}
    </nav>
  )
}
