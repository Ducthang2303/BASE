/**
 * Trang "/gioi-thieu/gioi-thieu-cuc": Giới thiệu Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể
 * (ảnh thiết kế "Giới thiệu Cục" + "GIỚI THIỆU CỤC - MOBILE" user gửi 14/12; Figma 766:7432, 772:8432).
 * Bố cục: PageHero → 2 cột: trái Giới thiệu, Chức năng nhiệm vụ quyền hạn, Các tệp đính kèm, Liên hệ;
 * phải AboutSidebar. Nội dung mẫu ở core/services/about.ts. Server Component, có trong sitemap.
 */

import { buildMetadata, absoluteUrl } from '@/core/utils/helpers/seo-metadata'
import { getAgencyAbout } from '@/core/services/about'
import { PageHero } from '@/shared/components/ui/PageHero'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { FileList } from '@/shared/components/ui/FileList'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { AboutContact, AboutIntro, AboutSidebar } from '@/features/gioi-thieu/AboutParts'

const PATH = '/gioi-thieu/gioi-thieu-cuc'
const TITLE = 'Giới thiệu về Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể'

export const metadata = buildMetadata({
  title: TITLE,
  description:
    'Chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể, Bộ Tài chính.',
  path: PATH,
})

export default async function AgencyAboutPage() {
  const about = await getAgencyAbout()

  return (
    <div className="page-full">
      <MobileAppBar title="Giới thiệu" subtitle="Cổng thông tin doanh nghiệp" backHref="/gioi-thieu" />
      <PageHero
        title={TITLE}
        description="Thông tin về chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể."
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Giới thiệu', path: '/gioi-thieu' },
          { name: 'Giới thiệu về Cục', path: PATH },
        ]}
      />
      <div className="container about-grid">
        <div className="about-col">
          <AboutIntro
            heading="Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể"
            paragraphs={about.paragraphs}
            facts={about.facts}
            shareUrl={absoluteUrl(PATH)}
          />

          <SectionCard title="Chức năng, nhiệm vụ, quyền hạn" className="about-duties-card">
            {/* Điện thoại: nội dung dài nằm trong khung cuộn riêng (thiết kế "Vuốt trong khung để xem tiếp"). */}
            <p className="about-duties-hint">Vuốt trong khung để xem tiếp nội dung ↓</p>
            <div className="about-duties-scroll">
              <p className="about-duties-lead">{about.dutiesLead}</p>
              <ol className="about-duties">
                {about.duties.map((d, i) => (
                  <li key={i}>
                    {d.title && <strong>{d.title}</strong>}
                    {d.items.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </li>
                ))}
              </ol>
            </div>
          </SectionCard>

          <SectionCard title="Các tệp đính kèm">
            <FileList files={about.attachments} />
          </SectionCard>

          <AboutContact contact={about.contact} />
        </div>

        <AboutSidebar />
      </div>
    </div>
  )
}
