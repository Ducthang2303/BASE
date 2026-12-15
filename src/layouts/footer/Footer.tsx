/**
 * Footer mọi trang (Figma "Cổng TTDN / Web / Chân trang"): nền gradient xanh, 4 cột
 * (thông tin cơ quan, Thông tin, Hỗ trợ, Thông tin liên hệ). Dữ liệu ở siteConfig.footer. Server Component.
 * Bản có mạng xã hội + thống kê truy cập (Figma 943:6794) đã bỏ: thiết kế chốt 14/12 chỉ có 4 cột.
 */

import Link from 'next/link'
import { siteConfig } from '@/core/constants/site'

export function Footer() {
  const { footer } = siteConfig
  return (
    <footer className="site-footer">
      <div className="container-wide footer-grid">
        <section className="footer-col footer-about">
          <h2 className="footer-title">{footer.title}</h2>
          {footer.about.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
        {footer.columns.map((col) => (
          <nav key={col.title} className="footer-col" aria-label={col.title}>
            <h2 className="footer-title">{col.title}</h2>
            <ul>
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <section className="footer-col">
          <h2 className="footer-title">Thông tin liên hệ</h2>
          {footer.contact.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
      </div>
    </footer>
  )
}
