import Link from 'next/link'
import { siteConfig } from '@/config/site'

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
