'use client'

/**
 * Thanh tab đáy trên điện thoại (Figma "Mobile": Trang chủ / Tin tức / Thủ tục / Hỗ trợ DN / Thêm).
 * - Chỉ hiện ở màn ≤ 860px (CSS .mobile-tabbar); ở đó menu chính (Nav) bị ẩn nên thanh này là lối điều hướng.
 * - "Hỗ trợ DN" mở bottom sheet danh mục con của mục "Hỗ trợ doanh nghiệp" trong siteConfig.nav.
 * - "Thêm" mở bottom sheet: Tài khoản + các mục menu chính chưa có tab riêng (để không mất lối vào trang nào).
 * - Đặt trong Header nhưng position: fixed nên luôn nằm đáy màn hình; body chừa padding-bottom tương ứng.
 */

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  FileTextOutlined,
  HomeOutlined,
  MenuOutlined,
  ProfileOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { siteConfig, type NavLink } from '@/core/constants/site'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { Drawer } from '@/shared/components/ui/antd'
import { NavMenuList, isActivePath } from '@/layouts/header/Nav'

const LINK_TABS = [
  { href: '/', label: 'Trang chủ', icon: <HomeOutlined /> },
  { href: '/blog', label: 'Tin tức', icon: <FileTextOutlined /> },
  { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục', icon: <ProfileOutlined /> },
]

const supportItem = siteConfig.nav.find((item) => item.children)
const supportLinks = supportItem?.children ?? []
const moreLinks: NavLink[] = [
  { href: LOGIN_PATH, label: 'Tài khoản', description: 'Đăng nhập, hồ sơ tài khoản', icon: 'account' },
  ...siteConfig.nav.filter((item) => !item.children && !LINK_TABS.some((tab) => tab.href === item.href)),
]

type Sheet = 'support' | 'more' | null

export function MobileTabBar() {
  const pathname = usePathname()
  const [sheet, setSheet] = useState<Sheet>(null)
  const close = () => setSheet(null)

  // Tab sheet sáng khi sheet đang mở hoặc đang ở một trang thuộc sheet đó.
  const inGroup = (links: NavLink[]) => links.some((l) => isActivePath(pathname, l.href))
  const sheetTabs = [
    { key: 'support' as const, label: 'Hỗ trợ DN', icon: <ShoppingOutlined />, links: supportLinks },
    { key: 'more' as const, label: 'Thêm', icon: <MenuOutlined />, links: moreLinks },
  ]

  return (
    <>
      <nav className="mobile-tabbar" aria-label="Điều hướng trên điện thoại">
        {LINK_TABS.map((tab) => {
          const active = sheet === null && isActivePath(pathname, tab.href)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`mobile-tab${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </Link>
          )
        })}
        {sheetTabs.map((tab) => {
          const active = sheet === tab.key || (sheet === null && inGroup(tab.links))
          return (
            <button
              key={tab.key}
              type="button"
              className={`mobile-tab${active ? ' is-active' : ''}`}
              aria-haspopup="dialog"
              aria-expanded={sheet === tab.key}
              onClick={() => setSheet(tab.key)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>
      {/* Một Drawer cho cả 2 sheet; size="auto" + bo góc trên theo mẫu AddFieldModal (style inline,
          không override class .ant-*). */}
      <Drawer
        open={sheet !== null}
        onClose={close}
        placement="bottom"
        size="auto"
        title={sheet === 'support' ? supportItem?.label : 'Thêm'}
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '85vh' },
          body: { padding: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' },
        }}
      >
        <NavMenuList items={sheet === 'support' ? supportLinks : moreLinks} showDescription onNavigate={close} />
      </Drawer>
    </>
  )
}
