/**
 * Trang chủ "/" (Figma "Trang chủ - bản sửa"). Nhóm (marketing) chỉ để gom route, không xuất hiện trên URL.
 * Bố cục: banner (h1 + ô tìm kiếm + tìm kiếm phổ biến) → 2 cột:
 *   trái: Tin tức, Dịch vụ hỗ trợ doanh nghiệp, Thông tin tư liệu; phải: Sự kiện, khối Hỗ trợ doanh nghiệp.
 * Header/menu/footer nằm ở app/layout.tsx. Khối nội dung dùng SectionCard (shared/components/ui).
 * Điện thoại (≤ 860px, Figma "phone-content"): cùng HTML, CSS đổi bố cục: tin dạng hàng, sự kiện vuốt ngang,
 * dịch vụ lưới 2×2, ẩn khối Hỗ trợ doanh nghiệp cột phải (Figma mobile không có; các link này vẫn có ở footer).
 * Server Component: nội dung có sẵn trong HTML cho SEO; 1 thẻ <h1> duy nhất (trong banner).
 */

import Image from 'next/image'
import Link from 'next/link'
import {
  AuditOutlined,
  BankOutlined,
  BarChartOutlined,
  CalendarOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  LineChartOutlined,
  MailOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  RightOutlined,
  SearchOutlined,
  TeamOutlined,
} from '@/shared/components/ui/icons'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getHomeData } from '@/core/services/home'
import { SectionCard } from '@/shared/components/ui/SectionCard'

export const metadata = buildMetadata({ path: '/' })

const POPULAR_SEARCHES = ['Chính sách hỗ trợ', 'Báo cáo thị trường', 'Văn bản pháp luật', 'Thủ tục hành chính']

// Ô đầu tiên nền đỏ (featured) theo Figma: dịch vụ được dùng nhiều nhất.
const SERVICES = [
  { href: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep', label: 'Hồ sơ doanh nghiệp', icon: <BankOutlined />, featured: true },
  { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục hành chính', icon: <AuditOutlined /> },
  { href: '/phan-anh-kien-nghi', label: 'Phản ánh, kiến nghị', icon: <MessageOutlined /> },
  { href: '/bo-cong-cu-danh-gia', label: 'Bộ công cụ đánh giá Doanh nghiệp', icon: <BarChartOutlined /> },
]

const DOCUMENTS = [
  { href: '/van-ban-phap-luat', label: 'Văn bản pháp luật', icon: <ReadOutlined /> },
  { href: '/ho-tro-doanh-nghiep/thong-tin-thi-truong', label: 'Thông tin thị trường, ngành hàng', icon: <LineChartOutlined /> },
  { href: '/ho-tro-doanh-nghiep/chuong-trinh-ho-tro', label: 'Chương trình hỗ trợ, xúc tiến', icon: <TeamOutlined /> },
  { href: '/ho-tro-doanh-nghiep/ket-noi-doi-tac', label: 'Kết nối nhà cung cấp, đối tác', icon: <GlobalOutlined /> },
]

const SUPPORT_LINKS = [
  { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng', icon: <ReadOutlined /> },
  { href: '/hoi-dap', label: 'Câu hỏi thường gặp (FAQ)', icon: <QuestionCircleOutlined /> },
  { href: '/phan-anh-kien-nghi', label: 'Gửi phản ánh, kiến nghị', icon: <MailOutlined /> },
  { href: '/lien-he', label: 'Liên hệ bộ phận hỗ trợ', icon: <CustomerServiceOutlined /> },
]

/** Ngày + địa điểm của tin/sự kiện. */
function Meta({ date, location }: { date?: string; location?: string }) {
  if (!date && !location) return null
  return (
    <p className="home-meta">
      {date && (
        <span>
          <CalendarOutlined /> {date}
        </span>
      )}
      {location && (
        <span>
          <EnvironmentOutlined /> {location}
        </span>
      )}
    </p>
  )
}

export default async function HomePage() {
  const { featured, news, events } = await getHomeData()

  return (
    <div className="home">
      <section className="home-hero">
        {/* Hình trang trí (Figma "Container + Shadow", ảnh 3x 1635×402); alt rỗng vì chỉ để trang trí. */}
        <Image src="/images/hero-art.png" alt="" width={545} height={134} className="home-hero-art" priority />
        {/* container-wide (lề 50px như header): chữ banner thẳng hàng với logo APED. */}
        <div className="container-wide home-hero-inner">
          <h1 className="home-hero-title">
            Cổng thông tin doanh nghiệp <span>nhỏ và vừa</span>
          </h1>
          {/* Form GET thuần: chạy cả khi chưa tải JS. ponytail: trang /tim-kiem chưa có, tạo trang thì đọc searchParams.q. */}
          <form action="/tim-kiem" className="home-search" role="search">
            <SearchOutlined className="home-search-icon" />
            <input
              type="search"
              name="q"
              placeholder="Tìm kiếm tin tức, văn bản pháp luật, báo cáo, dịch vụ hỗ trợ..."
              aria-label="Từ khoá tìm kiếm"
            />
            {/* Điện thoại chỉ hiện icon kính lúp (Figma mobile), nên có aria-label. */}
            <button type="submit" aria-label="Tìm kiếm">
              <span className="home-search-btn-text">Tìm kiếm</span>
              <SearchOutlined className="home-search-btn-icon" />
            </button>
          </form>
          <p className="home-popular">
            <span>Tìm kiếm phổ biến:</span>
            {POPULAR_SEARCHES.map((q) => (
              <Link key={q} href={`/tim-kiem?q=${encodeURIComponent(q)}`}>
                {q}
              </Link>
            ))}
          </p>
        </div>
      </section>

      <div className="container-wide home-grid">
        <div className="home-col">
          <SectionCard title="Tin tức" moreHref="/blog">
            <article className="home-featured">
              {featured.image && (
                <Image src={featured.image} alt={featured.title} width={343} height={170} className="home-featured-img" />
              )}
              <div>
                <h3 className="home-featured-title">
                  <Link href={featured.href}>{featured.title}</Link>
                </h3>
                <Meta date={featured.date} location={featured.location} />
                <p className="home-featured-summary">{featured.summary}</p>
                <Link href={featured.href} className="home-read-more">
                  Đọc tiếp →
                </Link>
              </div>
              {/* Mũi tên › chỉ hiện trên điện thoại, nơi tin hiển thị dạng hàng (Figma mobile). */}
              <RightOutlined className="home-row-arrow" aria-hidden />
            </article>
            <ul className="home-news-cards">
              {news.map((item, i) => (
                <li key={i} className="home-news-card">
                  {/* Chưa có ảnh: khối gradient giữ chỗ như Figma. */}
                  {item.image ? (
                    <Image src={item.image} alt={item.title} width={108} height={75} className="home-thumb" />
                  ) : (
                    <div className="home-thumb" />
                  )}
                  <div>
                    <h3>
                      <Link href={item.href}>{item.title}</Link>
                    </h3>
                    <p>{item.summary}</p>
                    {/* Ngày chỉ hiện trên điện thoại (thẻ desktop trong Figma không có ngày). */}
                    <Meta date={item.date} location={item.location} />
                  </div>
                  <RightOutlined className="home-row-arrow" aria-hidden />
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Dịch vụ hỗ trợ doanh nghiệp" bodyClassName="home-tiles">
            {SERVICES.map((s) => (
              <Link key={s.href} href={s.href} className={`home-tile${s.featured ? ' is-featured' : ''}`}>
                <span className="home-tile-icon">{s.icon}</span>
                <strong>{s.label}</strong>
              </Link>
            ))}
          </SectionCard>

          <SectionCard title="Thông tin, tư liệu doanh nghiệp" moreHref="/van-ban-phap-luat" bodyClassName="home-tiles home-docs">
            {DOCUMENTS.map((d) => (
              <Link key={d.href} href={d.href} className="home-doc">
                <span className="home-doc-icon">{d.icon}</span>
                <strong>{d.label}</strong>
              </Link>
            ))}
          </SectionCard>
        </div>

        <aside className="home-col">
          {/* Điện thoại: danh sách sự kiện thành dải vuốt ngang (scroll-snap), xem CSS .home-events. */}
          <SectionCard title="Sự kiện doanh nghiệp" moreHref="/su-kien">
            <ul className="home-events">
              {events.map((e) => (
                <li key={e.title} className="home-event">
                  <div className="home-thumb" />
                  <div>
                    <h3>
                      <Link href={e.href}>{e.title}</Link>
                    </h3>
                    <Meta date={e.date} location={e.location} />
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>

          <nav className="home-support" aria-labelledby="home-support-title">
            <h2 id="home-support-title" className="home-support-title">
              <CustomerServiceOutlined /> Hỗ trợ doanh nghiệp
            </h2>
            <ul>
              {SUPPORT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>
                    {l.icon}
                    <span className="home-support-label">{l.label}</span>
                    <RightOutlined className="home-support-arrow" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  )
}
