/**
 * Header mọi trang (Figma "Cổng TTDN / Web / Đầu trang" + "Menu chính"). Server Component.
 * - Dòng trên: logo APED + tên cơ quan (về trang chủ), liên kết nhanh, ngôn ngữ, nút Đăng nhập.
 * - Điện thoại (≤ 860px, Figma "Trang chủ - mobile" 494:11145): dải navy, logo trắng + tên cơ quan 2 dòng nhỏ,
 *   nút ☰ bên trái (mở sheet "Thêm"), bên phải icon Tìm kiếm + Chuông (.header-icon, CSS ẩn trên máy tính).
 * - Dòng dưới: Nav (menu chính dải xanh). Điện thoại: ẩn liên kết nhanh + Nav, điều hướng bằng MobileTabBar.
 * - Biến thể "đã đăng nhập": ô tài khoản HeaderAccount (avatar, tên, menu sự kiện của doanh nghiệp). Hiện dùng tài
 *   khoản DN giả lập (DEMO_DN_LOGIN) vì chưa có màn đăng nhập; trước ô tài khoản là chuông tròn có badge số thông báo
 *   (.header-bell, chỉ máy tính; điện thoại dùng chuông .header-icon cũng có badge).
 */

import Image from 'next/image'
import Link from 'next/link'
import {
  BookOutlined,
  DownOutlined,
  GlobalOutlined,
  QuestionCircleOutlined,
  BellOutlined,
  SearchOutlined,
} from '@/shared/components/ui/icons'
import { siteConfig } from '@/core/constants/site'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { AppButton } from '@/shared/components/ui/AppButton'
import { Nav } from '@/layouts/header/Nav'
import { MobileTabBar } from '@/layouts/header/MobileTabBar'
import { MobileMenuButton } from '@/layouts/header/MobileMenuButton'
import { HeaderAccount } from '@/layouts/header/HeaderAccount'
import { DEMO_DN_LOGIN, DEMO_NOTIFICATION_COUNT } from '@/core/services/current-user'

// Icon theo thứ tự siteConfig.quickLinks (Hướng dẫn sử dụng, Hỏi đáp).
const QUICK_LINK_ICONS = [<BookOutlined key="book" />, <QuestionCircleOutlined key="help" />]

export function Header() {
  const { agency } = siteConfig
  return (
    <header className="site-header">
      <div className="container-wide header-top">
        {/* Chỉ hiện trên điện thoại (CSS .header-icon). */}
        <MobileMenuButton />
        <Link href="/" className="brand" aria-label={`${siteConfig.name} - Trang chủ`}>
          <Image src={agency.logo} alt="Biểu trưng APED" width={121} height={43} priority className="brand-logo" />
          {/* Bản logo trắng nền trong cho dải header navy trên điện thoại (logo gốc có nền trắng đặc,
              lọc CSS sẽ thành khối trắng). CSS chỉ hiện 1 trong 2 ảnh theo khổ màn hình. */}
          <Image src={agency.logoLight} alt="" width={121} height={43} priority className="brand-logo-light" />
          <span className="brand-divider" aria-hidden />
          <span className="brand-agency">
            <span className="brand-parent">{agency.parent}</span>
            {agency.nameLines.map((line) => (
              <strong key={line}>{line}</strong>
            ))}
          </span>
        </Link>
        <div className="header-actions">
          {siteConfig.quickLinks.map((link, i) => (
            <Link key={link.href} href={link.href} className="header-link">
              {QUICK_LINK_ICONS[i]}
              {link.label}
            </Link>
          ))}
          {/* ponytail: chưa có i18n (CLAUDE.md: không thêm khi chưa yêu cầu) → chỉ hiển thị, chưa đổi được ngôn ngữ. */}
          <span className="header-link">
            <GlobalOutlined />
            Tiếng Việt
            <DownOutlined className="header-link-caret" />
          </span>
          {/* Đã đăng nhập (hiện là tài khoản DN giả lập, xem core/services/current-user.ts): ô tài khoản + menu
              Danh sách sự kiện / Sự kiện của tôi thay nút Đăng nhập. */}
          {DEMO_DN_LOGIN ? (
            <>
              {/* ponytail: chưa có trang/API thông báo nên chuông chưa mở gì; số lấy từ DEMO_NOTIFICATION_COUNT. */}
              <button type="button" className="header-bell" aria-label={`Thông báo (${DEMO_NOTIFICATION_COUNT} chưa đọc)`}>
                <BellOutlined />
                {DEMO_NOTIFICATION_COUNT > 0 && <span className="notif-badge">{DEMO_NOTIFICATION_COUNT}</span>}
              </button>
              <HeaderAccount />
            </>
          ) : (
            <span className="header-login">
              {/* header-login-btn: kích thước nút theo Figma (CSS); span .header-login để ẩn cả ô trên điện thoại. */}
              <AppButton href={LOGIN_PATH} label="Đăng nhập" className="header-login-btn" />
            </span>
          )}
          {/* Chỉ hiện trên điện thoại: nút chữ "Đăng nhập" không vừa dải header 64px cạnh tên cơ quan. */}
          <Link href="/tim-kiem" className="header-icon" aria-label="Tìm kiếm">
            <SearchOutlined />
          </Link>
          {/* ponytail: Figma là chuông thông báo; chưa có đăng nhập/thông báo nên chuông dẫn tới trang đăng nhập. */}
          <Link href={LOGIN_PATH} className="header-icon" aria-label="Thông báo (cần đăng nhập)">
            <BellOutlined />
            {DEMO_DN_LOGIN && DEMO_NOTIFICATION_COUNT > 0 && <span className="notif-badge">{DEMO_NOTIFICATION_COUNT}</span>}
          </Link>
        </div>
      </div>
      <Nav />
      <MobileTabBar />
    </header>
  )
}
