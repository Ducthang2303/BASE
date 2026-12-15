'use client'

/**
 * Ô tài khoản trên header khi đã đăng nhập (Figma "Đầu trang" bản đăng nhập: avatar chữ tắt, tên, vai trò · doanh nghiệp).
 * Bấm mở menu: Hồ sơ của tôi, Danh sách sự kiện, Sự kiện của tôi (các màn riêng của doanh nghiệp).
 * Ẩn trên điện thoại (CSS .header-login); điện thoại vào các màn này qua sheet "Thêm" của MobileTabBar.
 */

import Link from 'next/link'
import { CalendarOutlined, DownOutlined, FileTextOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { Dropdown } from '@/shared/components/ui/antd'
import { CURRENT_DN_USER, DN_ACCOUNT_LINKS } from '@/core/services/current-user'

const ICONS = [<FileTextOutlined key="dossier" />, <UnorderedListOutlined key="list" />, <CalendarOutlined key="mine" />]

export function HeaderAccount() {
  const user = CURRENT_DN_USER
  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items: DN_ACCOUNT_LINKS.map((l, i) => ({
          key: l.href,
          icon: ICONS[i],
          label: <Link href={l.href}>{l.label}</Link>,
        })),
      }}
    >
      <button type="button" className="header-account header-login" aria-label={`Tài khoản ${user.name}`}>
        <span className="header-avatar" aria-hidden="true">
          {user.initials}
        </span>
        <span className="header-account-text">
          <strong>{user.name}</strong>
          <span>
            {user.role} · {user.company}
          </span>
        </span>
        <DownOutlined className="header-link-caret" />
      </button>
    </Dropdown>
  )
}
