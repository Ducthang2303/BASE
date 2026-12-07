import Link from 'next/link'
import { siteConfig } from '@/config/site'
import { Nav } from '@/components/layout/Nav'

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
