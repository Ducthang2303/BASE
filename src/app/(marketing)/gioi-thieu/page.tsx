/**
 * Trang "/gioi-thieu": Giới thiệu Cổng thông tin doanh nghiệp (Figma "MH - Giới thiệu" 509:707, mobile 509:1252).
 * Thiết kế: ảnh "MH - Giới thiệu - Bạn đọc" (máy tính) và "... 1" (điện thoại) user gửi 14/12.
 * Bố cục: PageHero (breadcrumb + h1) → 2 cột: trái Giới thiệu, Dịch vụ, Nội dung nổi bật, Hướng dẫn sử dụng,
 * Liên hệ; phải AboutSidebar. Điện thoại: thanh MobileAppBar thay header + PageHero, 1 cột, bỏ khối
 * "Nội dung nổi bật", cột phải xuống cuối (CSS .about-grid).
 * Nội dung mẫu ở core/services/about.ts; khối dùng chung với trang Cục ở features/gioi-thieu/AboutParts.
 * Server Component; trang tĩnh, đã có trong staticRoutes của sitemap.
 */

import Link from 'next/link'
import {
  AuditOutlined,
  BarChartOutlined,
  FolderOutlined,
  MessageOutlined,
  SearchOutlined,
} from '@/shared/components/ui/icons'
import { buildMetadata, absoluteUrl } from '@/core/utils/helpers/seo-metadata'
import { getPortalAbout } from '@/core/services/about'
import { PageHero } from '@/shared/components/ui/PageHero'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { FileList } from '@/shared/components/ui/FileList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { AboutContact, AboutIntro, AboutSidebar } from '@/features/gioi-thieu/AboutParts'

const PATH = '/gioi-thieu'

export const metadata = buildMetadata({
  title: 'Giới thiệu Cổng thông tin doanh nghiệp',
  description: 'Kênh thông tin chính thống, miễn phí hỗ trợ doanh nghiệp nhỏ và vừa do Bộ Tài chính quản lý.',
  path: PATH,
})

const SERVICES = [
  { href: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep', label: 'Hồ sơ doanh nghiệp', icon: <FolderOutlined /> },
  { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục hành chính', icon: <AuditOutlined /> },
  { href: '/phan-anh-kien-nghi', label: 'Phản ánh, kiến nghị', icon: <MessageOutlined /> },
  { href: '/bo-cong-cu-danh-gia', label: 'Bộ công cụ đánh giá DNNVV', icon: <BarChartOutlined /> },
  { href: '/ho-tro-doanh-nghiep/thong-tin-thi-truong', label: 'Nghiên cứu ngành, thị trường', icon: <SearchOutlined /> },
]

// Figma "Một số nội dung, nền tảng nổi bật": 4 nhóm link (sơ đồ nhanh của Cổng).
const SITEMAP = [
  {
    title: 'Giới thiệu',
    links: [
      { href: '/gioi-thieu', label: 'Giới thiệu Cổng' },
      { href: '/lien-he', label: 'Liên hệ' },
    ],
  },
  {
    title: 'Thông tin',
    links: [
      { href: '/tin-tuc', label: 'Tin tức, thông báo' },
      { href: '/van-ban-phap-luat', label: 'Văn bản pháp luật' },
      { href: '/nghien-cuu-thi-truong', label: 'Nghiên cứu thị trường' },
    ],
  },
  {
    title: 'Dịch vụ',
    links: [
      { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục hành chính' },
      { href: '/phan-anh-kien-nghi', label: 'Phản ánh, kiến nghị' },
      { href: '/bo-cong-cu-danh-gia', label: 'Bộ công cụ đánh giá' },
    ],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng' },
      { href: '/hoi-dap', label: 'Câu hỏi thường gặp' },
      { href: '/lien-ket-he-thong', label: 'Liên kết hệ thống' },
    ],
  },
]

export default async function AboutPage() {
  const about = await getPortalAbout()

  return (
    <div className="page-full">
      <MobileAppBar title="Giới thiệu" />
      <PageHero
        title="Giới thiệu Cổng thông tin doanh nghiệp"
        description="Kênh thông tin chính thống, miễn phí hỗ trợ doanh nghiệp nhỏ và vừa"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Giới thiệu', path: PATH },
        ]}
      />
      <div className="container about-grid">
        <div className="about-col">
          <AboutIntro
            heading="Giới thiệu Cổng thông tin doanh nghiệp"
            paragraphs={about.paragraphs}
            facts={about.facts}
            shareUrl={absoluteUrl(PATH)}
            moreHref="/gioi-thieu/gioi-thieu-cuc"
          />

          <SectionCard title="Dịch vụ, thông tin hỗ trợ doanh nghiệp" moreHref="/ho-tro-doanh-nghiep" className="about-services-card">
            <div className="about-services">
              {SERVICES.map((s) => (
                <Link key={s.href} href={s.href} className="about-service">
                  <span className="about-service-icon">{s.icon}</span>
                  {s.label}
                </Link>
              ))}
            </div>
          </SectionCard>

          {/* Khối này không có trên bản điện thoại (CSS ẩn ≤ 860px). */}
          <SectionCard title="Một số nội dung, nền tảng nổi bật" moreHref="/tin-tuc" moreLabel="Xem thêm" className="about-sitemap-card">
            <div className="about-sitemap">
              {SITEMAP.map((g) => (
                <section key={g.title}>
                  <h3>{g.title}</h3>
                  <ul>
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Hướng dẫn sử dụng" moreHref="/huong-dan-su-dung">
            <FileList files={about.guides} />
          </SectionCard>

          <AboutContact contact={about.contact} variant="actions" />
        </div>

        <AboutSidebar />
      </div>
    </div>
  )
}
