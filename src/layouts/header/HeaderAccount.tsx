'use client'

/**
 * Hai ô tài khoản đặt cạnh nhau trên header: Người dùng doanh nghiệp và Quản trị viên (mô phỏng phân quyền,
 * chưa có đăng nhập). Ô đang dùng hiện đầy đủ như Figma "Đầu trang" và bấm mở menu màn riêng; bấm ô còn lại
 * thì chuyển sang tài khoản đó.
 * - Màn riêng của một tài khoản (ADMIN_PATHS, DN_PATHS) tự chọn đúng tài khoản; các trang chung giữ lựa chọn
 *   gần nhất (localStorage). Server luôn vẽ tài khoản doanh nghiệp.
 * Ẩn trên điện thoại (CSS .header-login); điện thoại vào các màn này qua sheet "Thêm" của MobileTabBar.
 */

import { useEffect, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AuditOutlined, CalendarOutlined, DownOutlined, FileTextOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { Dropdown } from '@/shared/components/ui/antd'
import {
  ADMIN_ACCOUNT_LINKS,
  ADMIN_PATHS,
  CURRENT_ADMIN_USER,
  CURRENT_DN_USER,
  DN_ACCOUNT_LINKS,
  DN_PATHS,
} from '@/core/services/current-user'
import { isActivePath } from '@/layouts/header/Nav'

const ICONS: Record<string, React.ReactNode> = {
  '/ho-so-cua-toi': <FileTextOutlined />,
  '/su-kien/danh-sach': <UnorderedListOutlined />,
  '/su-kien/cua-toi': <CalendarOutlined />,
  '/tiep-nhan-phan-anh': <AuditOutlined />,
}

type AccountKey = 'dn' | 'admin'

// Thứ tự cố định để hai ô không đổi chỗ khi chuyển tài khoản.
const ACCOUNTS = [
  { key: 'dn', user: CURRENT_DN_USER, links: DN_ACCOUNT_LINKS },
  { key: 'admin', user: CURRENT_ADMIN_USER, links: ADMIN_ACCOUNT_LINKS },
] as const

const STORAGE_KEY = 'demo-account'
const CHANGE_EVENT = 'demo-account-change'

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => window.removeEventListener(CHANGE_EVENT, onChange)
}
const readChoice = (): AccountKey => (localStorage.getItem(STORAGE_KEY) === 'admin' ? 'admin' : 'dn')
const choose = (key: AccountKey) => {
  localStorage.setItem(STORAGE_KEY, key)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function HeaderAccount() {
  const pathname = usePathname()
  const router = useRouter()
  const chosen = useSyncExternalStore(subscribe, readChoice, () => 'dn' as const)
  const under = (paths: string[]) => paths.some((path) => isActivePath(pathname, path))
  const forced: AccountKey | null = under(ADMIN_PATHS) ? 'admin' : under(DN_PATHS) ? 'dn' : null
  const active = forced ?? chosen

  // Vào thẳng màn riêng (gõ URL, bấm menu) thì nhớ luôn tài khoản đó cho các trang chung sau đó.
  useEffect(() => {
    if (forced) choose(forced)
  }, [forced])

  const switchTo = (key: AccountKey) => {
    choose(key)
    if (key === 'admin') router.push(ADMIN_PATHS[0])
    // Đang ở màn quản trị thì phải rời đi, không thì ô Quản trị vẫn được chọn.
    else if (forced === 'admin') router.push('/phan-anh-kien-nghi')
  }

  return (
    <div className="header-accounts header-login" role="group" aria-label="Chọn tài khoản">
      {ACCOUNTS.map(({ key, user, links }) => {
        const selected = key === active
        const button = (
          <button
            type="button"
            className={`header-account${selected ? ' is-selected' : ''}`}
            aria-pressed={selected}
            aria-label={selected ? `Tài khoản ${user.name}` : `Chuyển sang tài khoản ${user.name}`}
            title={`${user.name} · ${user.role}`}
            onClick={selected ? undefined : () => switchTo(key)}
          >
            <span className="header-avatar" aria-hidden="true">
              {user.initials}
            </span>
            <span className="header-account-text">
              <strong>{user.name}</strong>
              <span>
                {user.role}
                {selected && <i className="header-account-company"> · {user.company}</i>}
              </span>
            </span>
            {selected && <DownOutlined className="header-link-caret" />}
          </button>
        )
        if (!selected) return <span key={key}>{button}</span>
        return (
          <Dropdown
            key={key}
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: links.map((l) => ({ key: l.href, icon: ICONS[l.href], label: <Link href={l.href}>{l.label}</Link> })),
            }}
          >
            {button}
          </Dropdown>
        )
      })}
    </div>
  )
}
