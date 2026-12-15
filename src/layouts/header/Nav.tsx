'use client'

/**
 * Menu chính dải xanh dưới header (Figma "Cổng TTDN / Web / Menu chính"), lấy mục từ siteConfig.nav.
 * - Client Component vì cần usePathname để tô mục đang xem.
 * - Mục có children: danh mục thả xuống mở bằng CSS :hover / :focus-within (không cần state,
 *   bàn phím Tab vào cũng mở). Điện thoại (≤ 860px) ẩn menu này, dùng MobileTabBar.
 * - NavMenuList dùng chung cho danh mục thả xuống và bottom sheet của MobileTabBar.
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  AuditOutlined,
  BankOutlined,
  BarChartOutlined,
  CalendarOutlined,
  FileTextOutlined,
  GiftOutlined,
  LinkOutlined,
  MessageOutlined,
  QrcodeOutlined,
  RightOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { flattenLinks, siteConfig, type NavIcon, type NavLink } from '@/core/constants/site'

const ICONS: Record<NavIcon, React.ReactNode> = {
  profile: <BankOutlined />,
  market: <BarChartOutlined />,
  partner: <LinkOutlined />,
  program: <GiftOutlined />,
  account: <UserOutlined />,
  news: <FileTextOutlined />,
  event: <CalendarOutlined />,
  ticket: <QrcodeOutlined />,
  approve: <AuditOutlined />,
  feedback: <MessageOutlined />,
}

/** true nếu đang ở href hoặc trang con của nó (vd /tin-tuc/abc thuộc /tin-tuc). */
export function isActivePath(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * Danh sách mục con: ô icon + tên (+ mô tả) + mũi tên ›. Mục đang xem được tô nền và viền trái.
 * Mục có children thì vẽ thêm một danh sách thụt vào ngay bên dưới (menu cấp kế tiếp).
 * @param showDescription hiện dòng mô tả (bottom sheet điện thoại có, dropdown desktop không, theo Figma).
 * @param onNavigate gọi khi bấm một mục (MobileTabBar dùng để đóng sheet).
 */
export function NavMenuList({
  items,
  showDescription,
  onNavigate,
}: {
  items: NavLink[]
  showDescription?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  // Chỉ tô mục khớp dài nhất: /su-kien/danh-sach khớp cả "/su-kien" lẫn "/su-kien/danh-sach" (menu Tin tức).
  const best = flattenLinks(items)
    .filter((i) => isActivePath(pathname, i.href))
    .reduce<string | undefined>((a, i) => (!a || i.href.length > a.length ? i.href : a), undefined)
  const renderList = (list: NavLink[], className: string) => (
    <ul className={className}>
      {list.map((item) => {
        const active = item.href === best
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`nav-menu-link${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
            >
              {item.icon && <span className="nav-menu-icon">{ICONS[item.icon]}</span>}
              <span className="nav-menu-text">
                <strong>
                  {item.label}
                  {item.tag && <span className="nav-menu-tag">{item.tag}</span>}
                </strong>
                {showDescription && item.description && <small>{item.description}</small>}
              </span>
              <RightOutlined className="nav-menu-arrow" />
            </Link>
            {item.children && renderList(item.children, 'nav-menu nav-menu-sub')}
          </li>
        )
      })}
    </ul>
  )
  return renderList(items, 'nav-menu')
}

export function Nav() {
  const pathname = usePathname()
  return (
    <nav className="main-nav" aria-label="Điều hướng chính">
      <ul className="container main-nav-list">
        {siteConfig.nav.map((item) => {
          // Mục cha sáng khi đang ở bất kỳ trang con nào của nó.
          // Tin tức không có danh mục thả xuống nhưng vẫn sáng ở các trang Sự kiện (newsLinks), như Figma sự kiện.
          const active =
            isActivePath(pathname, item.href) ||
            flattenLinks(item.children ?? []).some((c) => isActivePath(pathname, c.href)) ||
            !!item.also?.some((href) => isActivePath(pathname, href)) ||
            (item.href === '/tin-tuc' && siteConfig.newsLinks.some((l) => isActivePath(pathname, l.href)))
          return (
            <li key={item.href} className={`main-nav-item${item.children ? ' has-children' : ''}`}>
              <Link
                href={item.href}
                className={`main-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {/* Không có mũi tên ▾: Figma menu chính chỉ có chữ; danh mục vẫn mở khi rê chuột / Tab. */}
                {item.label}
              </Link>
              {item.children && (
                <div className="main-nav-dropdown">
                  <p className="nav-menu-title">{item.label}</p>
                  <NavMenuList items={item.children} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
