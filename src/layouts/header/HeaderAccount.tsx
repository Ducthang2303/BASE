'use client'

/**
 * Ô tài khoản trên header khi đã đăng nhập (Figma "Đầu trang" bản đăng nhập: avatar chữ tắt, tên, vai trò · đơn vị).
 * Bấm mở menu: Hồ sơ của tôi, Danh sách sự kiện, Sự kiện của tôi (các màn riêng của doanh nghiệp).
 * Ở màn quản trị (ADMIN_PATHS) hiện "Quản trị viên" như Figma (mô phỏng, chưa có đăng nhập); lối vào các màn
 * quản trị nằm ở menu chính, mục có nhãn "Quản trị".
 * Ẩn trên điện thoại (CSS .header-login); điện thoại vào các màn này qua sheet "Thêm" của MobileTabBar.
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarOutlined, DownOutlined, FileTextOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { Dropdown } from '@/shared/components/ui/antd'
import { ADMIN_PATHS, CURRENT_ADMIN_USER, CURRENT_DN_USER, DN_ACCOUNT_LINKS } from '@/core/services/current-user'
import { isActivePath } from '@/layouts/header/Nav'

const ICONS = [<FileTextOutlined key="dossier" />, <UnorderedListOutlined key="list" />, <CalendarOutlined key="mine" />]

export function HeaderAccount() {
  const pathname = usePathname()
  const admin = ADMIN_PATHS.some((path) => isActivePath(pathname, path))
  const user = admin ? CURRENT_ADMIN_USER : CURRENT_DN_USER
  const button = (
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
  )
  // Quản trị chưa có màn tài khoản riêng nên chỉ hiện ô (bọc Dropdown rỗng và tắt đi thì ô bị mờ).
  if (admin) return button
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
      {button}
    </Dropdown>
  )
}
