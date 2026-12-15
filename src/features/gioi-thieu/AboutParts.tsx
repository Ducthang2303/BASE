/**
 * Khối dùng chung của 2 trang Giới thiệu (/gioi-thieu và /gioi-thieu/gioi-thieu-cuc), theo ảnh thiết kế user gửi 14/12
 * (máy tính "MH - Giới thiệu - Bạn đọc", "Giới thiệu Cục"; điện thoại "MH - Giới thiệu - Bạn đọc 1", "GIỚI THIỆU CỤC - MOBILE"):
 * - AboutIntro: khối "Giới thiệu" (ảnh, đoạn văn, ô thông tin cơ quan, nút chia sẻ).
 *   Điện thoại: bỏ đầu khối, ảnh tràn trên cùng, tiêu đề in đậm trong thẻ, thông tin dạng nhãn/giá trị.
 * - AboutContact: khối "Liên hệ" 4 ô. variant="actions": điện thoại đổi thành 4 nút Gọi điện / Gửi email /
 *   Bản đồ / Giờ làm việc (trang Cổng); trang Cục giữ 4 ô thông tin.
 * - AboutSidebar: cột phải (Hỗ trợ doanh nghiệp + Liên kết hệ thống); điện thoại xuống cuối, liên kết cuộn ngang.
 * Server Component (riêng nút chia sẻ là client). Chỉ dùng trong 2 trang Giới thiệu nên nằm ở features/.
 */

import {
  ClockCircleOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  FileImageOutlined,
  MailOutlined,
  PhoneOutlined,
} from '@/shared/components/ui/icons'
import { siteConfig } from '@/core/constants/site'
import type { AboutContact as AboutContactData, AboutFact } from '@/core/services/about'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { ShareButtons } from '@/shared/components/ui/ShareButtons'
import { SupportBox } from '@/shared/components/ui/SupportBox'

type AboutIntroProps = {
  /** Tiêu đề trong thẻ, chỉ hiện trên điện thoại (máy tính đã có h1 ở PageHero). */
  heading: string
  paragraphs: string[]
  facts: AboutFact[]
  /** URL tuyệt đối của trang (absoluteUrl) cho nút chia sẻ. */
  shareUrl: string
  /** Có thì hiện "Xem đầy đủ →" ở đầu khối. */
  moreHref?: string
}

export function AboutIntro({ heading, paragraphs, facts, shareUrl, moreHref }: AboutIntroProps) {
  return (
    <SectionCard title="Giới thiệu" moreHref={moreHref} moreLabel="Xem đầy đủ" className="about-intro-card">
      <div className="about-intro">
        {/* ponytail: chưa có ảnh thật (Figma "Ảnh giới thiệu Cổng (CMS)"), khi có thì thay bằng next/image. */}
        <div className="about-photo" role="img" aria-label="Ảnh giới thiệu (chưa có)">
          <FileImageOutlined />
          Ảnh giới thiệu Cổng (CMS)
        </div>
        <div className="about-text">
          {/* h2 (không phải h1): trang chỉ có 1 h1 trong PageHero; dòng này CSS ẩn trên máy tính. */}
          <h2 className="about-intro-heading">{heading}</h2>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <dl className="about-facts">
            {facts.map((f) => (
              <div key={f.label} className="about-fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <ShareButtons url={shareUrl} />
        </div>
      </div>
    </SectionCard>
  )
}

/** Giá trị "(Cấu hình trên CMS)" là chữ giữ chỗ: không tạo link tel:/mailto: từ nó. */
const isPlaceholder = (v: string) => v.startsWith('(')

type AboutContactProps = {
  contact: AboutContactData
  /** 'actions': trên điện thoại hiện 4 nút hành động thay cho 4 ô thông tin (trang Giới thiệu Cổng). */
  variant?: 'info' | 'actions'
}

export function AboutContact({ contact, variant = 'info' }: AboutContactProps) {
  const rows = [
    { label: 'Địa chỉ', value: contact.address, icon: <EnvironmentOutlined /> },
    { label: 'Điện thoại', value: contact.phone, icon: <PhoneOutlined /> },
    { label: 'Email', value: contact.email, icon: <MailOutlined /> },
    { label: 'Giờ làm việc', value: contact.hours, icon: <ClockCircleOutlined /> },
  ]
  const actions = [
    {
      label: 'Gọi điện',
      sub: contact.phone,
      icon: <PhoneOutlined />,
      href: isPlaceholder(contact.phone) ? undefined : `tel:${contact.phone.replace(/[^\d+]/g, '')}`,
    },
    {
      label: 'Gửi email',
      sub: contact.email,
      icon: <MailOutlined />,
      href: isPlaceholder(contact.email) ? undefined : `mailto:${contact.email}`,
    },
    {
      label: 'Bản đồ',
      sub: 'Mở chỉ đường',
      icon: <EnvironmentOutlined />,
      href: isPlaceholder(contact.address)
        ? undefined
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`,
    },
    { label: 'Giờ làm việc', sub: contact.hoursShort, icon: <ClockCircleOutlined /> },
  ]

  return (
    <SectionCard title="Liên hệ" moreHref="/lien-he" moreLabel="Gửi liên hệ">
      <dl className={`about-contact${variant === 'actions' ? ' has-actions' : ''}`}>
        {rows.map((r) => (
          <div key={r.label}>
            <dt>
              {r.icon} {r.label}
            </dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      {variant === 'actions' && (
        <ul className="about-contact-actions">
          {actions.map((a) => {
            const body = (
              <>
                <strong>
                  {a.icon} {a.label}
                </strong>
                <small>{a.sub}</small>
              </>
            )
            return (
              <li key={a.label}>
                {a.href ? (
                  <a href={a.href} target={a.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                    {body}
                  </a>
                ) : (
                  <span>{body}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}

export function AboutSidebar() {
  return (
    <aside className="about-col about-aside">
      <SupportBox />
      {/* "Xem đầy đủ" chỉ có ở bản điện thoại (CSS ẩn trên máy tính). ponytail: trang /lien-ket-he-thong chưa có. */}
      <SectionCard title="Liên kết hệ thống" moreHref="/lien-ket-he-thong" moreLabel="Xem đầy đủ" className="about-links">
        <ul className="system-links">
          {siteConfig.systemLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer">
                <span>{l.label}</span>
                <ExportOutlined />
              </a>
            </li>
          ))}
        </ul>
      </SectionCard>
    </aside>
  )
}
