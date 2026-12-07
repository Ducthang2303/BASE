/**
 * Header trên cùng của mọi trang: logo (về trang chủ) + menu chính (Nav). Server Component.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'
import { Nav } from '@/layouts/header/Nav'

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          {siteConfig.name}
        </Link>
        <Nav />
      </div>
    </header>
  )
}
