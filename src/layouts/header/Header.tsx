/**
 * Header trên cùng của mọi trang: logo (về trang chủ) + menu chính (Nav). Server Component.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'
import { Nav } from '@/layouts/header/Nav'
import { RoleSwitcher } from '@/features/e-form/RoleSwitcher'

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          {siteConfig.name}
        </Link>
        {/* RoleSwitcher: vai trò MÔ PHỎNG của e-form, bỏ khi e-form dùng đăng nhập thật (authService). */}
        <div className="header-actions">
          <Nav />
          <RoleSwitcher />
        </div>
      </div>
    </header>
  )
}
