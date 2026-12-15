'use client'

/**
 * Thanh tab đáy trên điện thoại (Figma "Mobile": Trang chủ / Tin tức / Thủ tục / Hỗ trợ DN / Thêm).
 * - Chỉ hiện ở màn ≤ 860px (CSS .mobile-tabbar); ở đó menu chính (Nav) bị ẩn nên thanh này là lối điều hướng.
 * - "Tin tức", "Hỗ trợ DN" mở bottom sheet danh mục con của mục tương ứng trong siteConfig.nav
 *   (Tin tức có Quản lý sự kiện; trên máy tính đó là danh mục thả xuống).
 * - "Thêm" mở bottom sheet: Tài khoản + các mục menu chính chưa có tab riêng (để không mất lối vào trang nào).
 * - Đặt trong Header nhưng position: fixed nên luôn nằm đáy màn hình; body chừa padding-bottom tương ứng.
 */

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { siteConfig, type NavLink } from '@/core/constants/site'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { Drawer } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { NavMenuList, isActivePath } from '@/layouts/header/Nav'

// Tìm theo href (không lấy "mục đầu tiên có children"): Tin tức giờ cũng có danh mục con.
const newsItem = siteConfig.nav.find((item) => item.href === '/blog')
const supportItem = siteConfig.nav.find((item) => item.href === '/ho-tro-doanh-nghiep')

type Tab =
  | { key: string; label: string; icon: React.ReactNode; href: string }
  | { key: string; label: string; icon: React.ReactNode; links: NavLink[]; title: string }

// Icon nét 25px của Figma "Thanh điều hướng dưới" (public/icons/nav-*.svg), thay icon antd nét mảnh.
const navIcon = (name: 'nav-home' | 'nav-news' | 'nav-file' | 'nav-briefcase' | 'nav-menu') => <SvgIcon name={name} size={25} />

const baseTabs: Tab[] = [
  { key: 'home', href: '/', label: 'Trang chủ', icon: navIcon('nav-home') },
  newsItem?.children
    ? { key: 'news', label: 'Tin tức', icon: navIcon('nav-news'), links: newsItem.children, title: newsItem.label }
    : { key: 'news', href: '/blog', label: 'Tin tức', icon: navIcon('nav-news') },
  { key: 'procedure', href: '/thu-tuc-hanh-chinh', label: 'Thủ tục', icon: navIcon('nav-file') },
  {
    key: 'support',
    label: 'Hỗ trợ DN',
    icon: navIcon('nav-briefcase'),
    links: supportItem?.children ?? [],
    title: supportItem?.label ?? 'Hỗ trợ DN',
  },
]

// Mục menu chính đã có tab riêng (link hoặc sheet) thì không lặp lại trong "Thêm".
const coveredHrefs = new Set([
  ...baseTabs.flatMap((t) => ('href' in t ? [t.href] : [])),
  newsItem?.href,
  supportItem?.href,
])
const moreLinks: NavLink[] = [
  { href: LOGIN_PATH, label: 'Tài khoản', description: 'Đăng nhập, hồ sơ tài khoản', icon: 'account' },
  ...siteConfig.nav.filter((item) => !coveredHrefs.has(item.href)),
]
const TABS: Tab[] = [...baseTabs, { key: 'more', label: 'Thêm', icon: navIcon('nav-menu'), links: moreLinks, title: 'Thêm' }]

export function MobileTabBar() {
  const pathname = usePathname()
  const [sheet, setSheet] = useState<string | null>(null)
  const close = () => setSheet(null)
  const openTab = TABS.find((t) => t.key === sheet && 'links' in t)

  return (
    <>
      <nav className="mobile-tabbar" aria-label="Điều hướng trên điện thoại">
        {TABS.map((tab) => {
          if ('href' in tab) {
            const active = sheet === null && isActivePath(pathname, tab.href)
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`mobile-tab${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            )
          }
          // Tab sheet sáng khi sheet đang mở hoặc đang ở một trang thuộc sheet đó.
          const active = sheet === tab.key || (sheet === null && tab.links.some((l) => isActivePath(pathname, l.href)))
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
      {/* Một Drawer cho mọi sheet; size="auto" + bo góc trên theo mẫu AddFieldModal (style inline,
          không override class .ant-*). */}
      <Drawer
        open={!!openTab}
        onClose={close}
        placement="bottom"
        size="auto"
        title={openTab && 'title' in openTab ? openTab.title : undefined}
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '85vh' },
          body: { padding: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' },
        }}
      >
        {openTab && 'links' in openTab && <NavMenuList items={openTab.links} showDescription onNavigate={close} />}
      </Drawer>
    </>
  )
}
