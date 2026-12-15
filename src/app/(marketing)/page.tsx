/**
 * Trang chủ "/" (ảnh thiết kế "Trang chủ" + "phone-content" user gửi 14/12; Figma mobile 494:11145). Nhóm (marketing) chỉ để gom route, không xuất hiện trên URL.
 * Bố cục (theo ảnh thiết kế user gửi 14/12): banner (h1 + ô tìm kiếm + tìm kiếm phổ biến) → 2 cột:
 *   trái: Tin tức, Dịch vụ hỗ trợ doanh nghiệp, Thông tin tư liệu; phải: Sự kiện (5 sự kiện, ô lịch bên trái).
 * Header/menu/footer nằm ở app/layout.tsx. Khối nội dung dùng SectionCard (shared/components/ui).
 * Điện thoại (≤ 860px): cùng một HTML, CSS đổi bố cục theo Figma mobile: tin dạng danh sách (ảnh trái),
 *   sự kiện cuộn ngang + chấm vị trí, dịch vụ lưới 2×2 chỉ chữ; thứ tự khối Tin tức → Sự kiện → Dịch vụ → Tư liệu
 *   (class home-sec-* + CSS order). Không render 2 bản desktop/mobile để tránh trùng nội dung cho SEO.
 * Server Component: nội dung có sẵn trong HTML cho SEO; 1 thẻ <h1> duy nhất (trong banner).
 */

import Image from 'next/image'
import Link from 'next/link'
import {
  AuditOutlined,
  BankOutlined,
  BarChartOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  LineChartOutlined,
  MessageOutlined,
  ReadOutlined,
  RightOutlined,
  SearchOutlined,
  TeamOutlined,
} from '@/shared/components/ui/icons'
import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { getHomeData } from '@/core/services/home'
import { DEMO_DN_LOGIN } from '@/core/services/current-user'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { CarouselDots } from '@/shared/components/ui/CarouselDots'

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

const WEEKDAYS = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY']

/**
 * Ô lịch của sự kiện (máy tính và điện thoại, Figma: "THỨ NĂM / 28 / TH11") từ chuỗi DD/MM/YYYY.
 * Tính bằng Date theo giờ địa phương từ năm/tháng/ngày nên không lệch múi giờ giữa server và trình duyệt.
 */
function EventDate({ date }: { date: string }) {
  const [d, m, y] = date.split('/').map(Number)
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()]
  return (
    <p className="home-event-date" aria-hidden>
      <small>{weekday}</small>
      <strong>{String(d).padStart(2, '0')}</strong>
      <small>TH{m}</small>
    </p>
  )
}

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
            {/* Điện thoại: chỉ còn icon (Figma mobile), chữ vẫn có cho trình đọc màn hình qua aria-label. */}
            <button type="submit" aria-label="Tìm kiếm">
              <SearchOutlined className="home-search-btn-icon" />
              <span className="home-search-btn-text">Tìm kiếm</span>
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
          <SectionCard title="Tin tức" moreHref="/tin-tuc" className="home-sec-news">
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
                  {/* Tin chưa có ảnh: khối gradient giữ chỗ như Figma. */}
                  {item.image ? (
                    <Image src={item.image} alt={item.title} width={108} height={75} className="home-thumb" />
                  ) : (
                    <div className="home-thumb" />
                  )}
                  <h3>
                    <Link href={item.href}>{item.title}</Link>
                  </h3>
                  <p>{item.summary}</p>
                  {/* Ngày · nơi + mũi tên chỉ hiện trên điện thoại (Figma mobile), CSS ẩn ở máy tính. */}
                  <Meta date={item.date} location={item.location} />
                  <RightOutlined className="home-row-arrow" aria-hidden />
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Dịch vụ hỗ trợ doanh nghiệp" className="home-sec-services" bodyClassName="home-tiles">
            {SERVICES.map((s) => (
              <Link key={s.href} href={s.href} className={`home-tile${s.featured ? ' is-featured' : ''}`}>
                <span className="home-tile-icon">{s.icon}</span>
                <strong>{s.label}</strong>
              </Link>
            ))}
          </SectionCard>

          <SectionCard
            title="Thông tin, tư liệu doanh nghiệp"
            moreHref="/van-ban-phap-luat"
            className="home-sec-docs"
            bodyClassName="home-tiles home-docs"
          >
            {DOCUMENTS.map((d) => (
              <Link key={d.href} href={d.href} className="home-doc">
                <span className="home-doc-icon">{d.icon}</span>
                <strong>{d.label}</strong>
              </Link>
            ))}
          </SectionCard>
        </div>

        <aside className="home-col">
          {/* Đã đăng nhập (doanh nghiệp): "Xem tất cả" vào danh sách có lọc + đăng ký; khách: trang sự kiện chung. */}
          <SectionCard
            title="Sự kiện doanh nghiệp"
            moreHref={DEMO_DN_LOGIN ? '/su-kien/danh-sach' : '/su-kien'}
            className="home-sec-events"
          >
            {/* id cho CarouselDots: trên điện thoại danh sách cuộn ngang từng thẻ, chấm bên dưới báo vị trí. */}
            <ul className="home-events" id="home-events">
              {events.map((e) => (
                <li key={e.title} className="home-event">
                  <EventDate date={e.date} />
                  <div className="home-thumb" />
                  <div className="home-event-body">
                    <h3>
                      <Link href={e.href}>{e.title}</Link>
                    </h3>
                    <p className="home-event-meta">
                      <span>
                        <EnvironmentOutlined /> {e.location}
                      </span>
                      {e.time && (
                        <span>
                          <ClockCircleOutlined /> {e.time}
                        </span>
                      )}
                    </p>
                  </div>
                  <RightOutlined className="home-event-arrow" aria-hidden />
                </li>
              ))}
            </ul>
            <CarouselDots targetId="home-events" count={events.length} className="home-events-dots" />
          </SectionCard>
        </aside>
      </div>
    </div>
  )
}
