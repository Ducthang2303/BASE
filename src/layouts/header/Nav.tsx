/**
 * Menu điều hướng chính, lấy danh sách link từ siteConfig.nav. Server Component.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'

export function Nav() {
  return (
    <nav aria-label="Điều hướng chính">
      <ul className="nav-list">
        {siteConfig.nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
