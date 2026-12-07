/**
 * Footer cuối mọi trang: bản quyền + link menu. Server Component.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© {siteConfig.name}</p>
        <ul className="nav-list">
          {siteConfig.nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
