/**
 * Header mọi trang (Figma "Cổng TTDN / Web / Đầu trang" + "Menu chính"). Server Component.
 * - Dòng trên: logo APED + tên cơ quan (về trang chủ), liên kết nhanh, ngôn ngữ, nút Đăng nhập.
 * - Dòng dưới: Nav (menu chính dải xanh). Điện thoại: ẩn liên kết nhanh + Nav, điều hướng bằng MobileTabBar.
 * - Biến thể "đã đăng nhập" (chuông + avatar) trong Figma chưa làm: cần trạng thái đăng nhập từ authService
 *   (chỉ đọc được ở client), làm khi có màn đăng nhập.
 */

import Image from 'next/image'
import Link from 'next/link'
import { BookOutlined, DownOutlined, GlobalOutlined, QuestionCircleOutlined } from '@/shared/components/ui/icons'
import { siteConfig } from '@/core/constants/site'
import { LOGIN_PATH } from '@/core/utils/constants/auth'
import { AppButton } from '@/shared/components/ui/AppButton'
import { Nav } from '@/layouts/header/Nav'
import { MobileTabBar } from '@/layouts/header/MobileTabBar'

// Icon theo thứ tự siteConfig.quickLinks (Hướng dẫn sử dụng, Hỏi đáp).
const QUICK_LINK_ICONS = [<BookOutlined key="book" />, <QuestionCircleOutlined key="help" />]

export function Header() {
  const { agency } = siteConfig
  return (
    <header className="site-header">
      <div className="container-wide header-top">
        <Link href="/" className="brand" aria-label={`${siteConfig.name} - Trang chủ`}>
          <Image src={agency.logo} alt="Biểu trưng APED" width={121} height={43} priority />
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
          <AppButton href={LOGIN_PATH} label="Đăng nhập" className="header-login" />
        </div>
      </div>
      <Nav />
      <MobileTabBar />
    </header>
  )
}
