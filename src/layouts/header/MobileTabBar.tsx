'use client'

/**
 * Thanh tab đáy trên điện thoại (Figma "Mobile": Trang chủ / Tin tức / Thủ tục / Hỗ trợ DN / Thêm).
 * - Chỉ hiện ở màn ≤ 860px (CSS .mobile-tabbar); ở đó menu chính (Nav) bị ẩn nên thanh này là lối điều hướng.
 * - "Hỗ trợ DN" mở bottom sheet danh mục con của mục "Hỗ trợ doanh nghiệp" trong siteConfig.nav.
 * - "Thêm" mở bottom sheet: Tài khoản + các mục menu chính chưa có tab riêng (để không mất lối vào trang nào).
 * - Đặt trong Header nhưng position: fixed nên luôn nằm đáy màn hình; body chừa padding-bottom tương ứng.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { flattenLinks, siteConfig, type NavLink } from '@/core/constants/site'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { Drawer } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { NavMenuList, isActivePath } from '@/layouts/header/Nav'
import { OPEN_MOBILE_MENU } from '@/layouts/header/MobileMenuButton'

// Icon nét 25px của Figma "Thanh điều hướng dưới" (public/icons/nav-*.svg), thay icon antd nét mảnh.
const navIcon = (name: 'nav-home' | 'nav-news' | 'nav-file' | 'nav-briefcase' | 'nav-menu') => <SvgIcon name={name} size={25} />

// also: trang con thuộc nhóm của tab dù khác href. Figma sự kiện DN đặt Sự kiện dưới Tin tức (breadcrumb Tin tức › Sự kiện)
// nên ở /su-kien tab Tin tức sáng; các mục Sự kiện nằm trong sheet "Thêm" để có lối vào.
// /quan-ly-su-kien, /phe-duyet-su-kien (Biên tập viên, Kiểm duyệt) cũng nằm dưới Tin tức (newsLinks) nên sáng cùng tab.
const LINK_TABS: { href: string; label: string; icon: React.ReactNode; also?: string[] }[] = [
  { href: '/', label: 'Trang chủ', icon: navIcon('nav-home') },
  { href: '/tin-tuc', label: 'Tin tức', icon: navIcon('nav-news'), also: ['/su-kien', '/quan-ly-su-kien', '/phe-duyet-su-kien'] },
  { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục', icon: navIcon('nav-file') },
]

// Tìm theo href: từ khi Tin tức cũng có mục con, "mục đầu tiên có children" không còn là Hỗ trợ doanh nghiệp.
const supportItem = siteConfig.nav.find((item) => item.href === '/ho-tro-doanh-nghiep')
const supportLinks = supportItem?.children ?? []
// Mục con của Tin tức (Sự kiện...) không có tab riêng: đưa vào sheet "Thêm" để vẫn có lối vào trên điện thoại.
const newsSubLinks = siteConfig.newsLinks.filter((l) => l.href !== '/tin-tuc')
const moreLinks: NavLink[] = [
  { href: LOGIN_PATH, label: 'Tài khoản', description: 'Đăng nhập, hồ sơ tài khoản', icon: 'account' },
  // Ô tài khoản ở header bị ẩn trên điện thoại nên lối vào "Hồ sơ của tôi" phải có ở đây.
  { href: '/ho-so-cua-toi', label: 'Hồ sơ của tôi', description: 'Tra cứu, theo dõi hồ sơ đã nộp', icon: 'profile' },
  ...newsSubLinks,
  ...siteConfig.nav.filter((item) => !item.children && !LINK_TABS.some((tab) => tab.href === item.href)),
]

type Sheet = 'support' | 'more' | null

export function MobileTabBar() {
  const pathname = usePathname()
  const [sheet, setSheet] = useState<Sheet>(null)
  // Nút ☰ ở header (MobileMenuButton) mở cùng sheet "Thêm".
  useEffect(() => {
    const open = () => setSheet('more')
    window.addEventListener(OPEN_MOBILE_MENU, open)
    return () => window.removeEventListener(OPEN_MOBILE_MENU, open)
  }, [])
  const close = () => setSheet(null)

  // Tab sheet sáng khi sheet đang mở hoặc đang ở một trang thuộc sheet đó.
  const tabActive = (tab: (typeof LINK_TABS)[number]) =>
    [tab.href, ...(tab.also ?? [])].some((href) => isActivePath(pathname, href))
  // Trang đã thuộc một tab link (kể cả qua also) thì tab sheet không sáng theo, tránh 2 tab cùng sáng.
  const inGroup = (links: NavLink[], also: string[] = []) =>
    !LINK_TABS.some(tabActive) &&
    (flattenLinks(links).some((l) => isActivePath(pathname, l.href)) || also.some((href) => isActivePath(pathname, href)))
  const sheetTabs = [
    { key: 'support' as const, label: 'Hỗ trợ DN', icon: navIcon('nav-briefcase'), links: supportLinks, also: supportItem?.also },
    { key: 'more' as const, label: 'Thêm', icon: navIcon('nav-menu'), links: moreLinks },
  ]

  return (
    <>
      <nav className="mobile-tabbar" aria-label="Điều hướng trên điện thoại">
        {LINK_TABS.map((tab) => {
          const active = sheet === null && tabActive(tab)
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
          const active = sheet === tab.key || (sheet === null && inGroup(tab.links, tab.also))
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
