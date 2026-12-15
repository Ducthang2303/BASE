/**
 * Khối "Hỗ trợ doanh nghiệp" (Figma: cột phải trang chủ, cột phải trang Giới thiệu): đầu khối xanh đặc,
 * danh sách link Hướng dẫn / FAQ / Phản ánh / Liên hệ, mũi tên bên phải.
 * Tách từ trang chủ để Giới thiệu dùng lại; danh sách link nằm ở siteConfig.supportLinks.
 * HTML thuần → gọi được từ Server Component.
 *
 * @param className Class thêm cho khung ngoài (vd thứ tự khối trên điện thoại).
 * @param links     Danh sách link riêng (vd trang phản ánh); mặc định siteConfig.supportLinks.
 */

import Link from 'next/link'
import {
  CustomerServiceOutlined,
  MailOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  RightOutlined,
} from '@/shared/components/ui/icons'
import { siteConfig } from '@/core/constants/site'

// Icon theo thứ tự siteConfig.supportLinks; site.ts giữ dữ liệu thuần (không chứa JSX).
const ICONS = [
  <ReadOutlined key="guide" />,
  <QuestionCircleOutlined key="faq" />,
  <MailOutlined key="feedback" />,
  <CustomerServiceOutlined key="contact" />,
]

export function SupportBox({
  className,
  links = siteConfig.supportLinks,
}: {
  className?: string
  links?: { href: string; label: string }[]
}) {
  return (
    <nav className={`support-box${className ? ` ${className}` : ''}`} aria-labelledby="support-box-title">
      <h2 id="support-box-title" className="support-box-title">
        <CustomerServiceOutlined /> Hỗ trợ doanh nghiệp
      </h2>
      <ul>
        {links.map((l, i) => (
          <li key={l.href}>
            <Link href={l.href}>
              <span className="support-box-icon">{ICONS[i]}</span>
              <span className="support-box-label">{l.label}</span>
              <RightOutlined className="support-box-arrow" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
