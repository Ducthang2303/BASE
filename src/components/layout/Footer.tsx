import Link from 'next/link'
import { siteConfig } from '@/config/site'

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
