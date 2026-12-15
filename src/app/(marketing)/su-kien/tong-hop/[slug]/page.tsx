/**
 * Trang "/su-kien/tong-hop/[slug]": chi tiết bài tổng hợp kết quả sự kiện (Figma 797:5240, Bạn đọc + Người dùng DNNVV).
 * Bố cục: PageHero ("Tổng hợp sự kiện" là chữ thường, <h1> là tiêu đề bài) → 2 cột: trái bài viết (nhãn, tiêu đề,
 * thông tin đăng, tóm tắt, ảnh, khối sự kiện, 5 ô số liệu, Nội dung chính, Kết quả, Hình ảnh, Tài liệu, chia sẻ);
 * phải "Bài tổng hợp khác" + "Sự kiện sắp diễn ra" (nút đăng ký). Điện thoại: 1 cột.
 * Nút "Kết quả sự kiện" (danh sách DN, Sự kiện của tôi) trỏ về đây qua EventItem.reportSlug.
 * ponytail: chưa có trang danh sách "Tổng hợp sự kiện" → breadcrumb trỏ danh sách sự kiện đã kết thúc.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  CalendarOutlined,
  DownloadOutlined,
  EyeOutlined,
  PictureOutlined,
  FileOutlined,
  RightOutlined,
  UserOutlined,
} from '@/shared/components/ui/icons'
import { dateKey, getEvents, todayString } from '@/core/services/public-events'
import { getReport, getReports } from '@/core/services/event-reports'
import { absoluteUrl, buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { articleSchema } from '@/core/utils/helpers/seo-schema'
import { JsonLd } from '@/shared/components/seo/JsonLd'
import { PageHero } from '@/shared/components/ui/PageHero'
import { MobileAppBar } from '@/shared/components/ui/MobileAppBar'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { DateBox, EventPill } from '@/features/su-kien/EventParts'
import { EventRegisterButton } from '@/features/su-kien/EventRegisterButton'
import { ReportShare, ShareLink } from '@/features/su-kien/ReportShare'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

const isoDate = (d: string) => d.split('/').reverse().join('-')

export async function generateStaticParams() {
  return (await getReports()).map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const report = await getReport(slug)
  if (!report) notFound()
  return buildMetadata({
    title: report.title,
    description: report.lead,
    path: `/su-kien/tong-hop/${slug}`,
    article: { publishedTime: isoDate(report.publishedAt), authors: [report.editor] },
  })
}

export default async function EventReportPage({ params }: Props) {
  const { slug } = await params
  const [report, reports, events] = await Promise.all([getReport(slug), getReports(), getEvents()])
  if (!report) notFound()
  const path = `/su-kien/tong-hop/${slug}`
  const today = todayString()
  const event = events.find((e) => e.slug === report.eventSlug)
  // Sự kiện sắp diễn ra gần nhất (Figma: 2 sự kiện, có nút đăng ký).
  const upcoming = events
    .filter((e) => e.status === 'sap-dien-ra')
    .sort((a, b) => dateKey(a.date).localeCompare(dateKey(b.date)))
    .slice(0, 2)
  const others = reports.filter((r) => r.slug !== slug).slice(0, 3)
  const s = report.stats
  const n = new Intl.NumberFormat('vi-VN')

  return (
    // ev-dn: dùng chung kiểu nút/khối đã chỉnh theo Figma cho các màn sự kiện.
    <div className="page-full ev-dn">
      <JsonLd
        data={articleSchema(
          {
            slug,
            title: report.title,
            description: report.lead,
            content: [],
            author: report.editor,
            publishedAt: isoDate(report.publishedAt),
          },
          path,
        )}
      />
      {/* Điện thoại (Figma "Chi tiết bài tổng hợp" mobile): thanh "‹ Tổng hợp sự kiện", ảnh bìa tràn viền trên cùng,
          số liệu 3 ô, thẻ "Sự kiện gốc"; bỏ biên tập viên, hàng chia sẻ cuối bài và khối Sự kiện sắp diễn ra (CSS). */}
      <MobileAppBar title="Tổng hợp sự kiện" backHref="/su-kien" />
      <PageHero
        title="Tổng hợp sự kiện"
        titleAs="p"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Tin tức', path: '/tin-tuc' },
          { name: 'Tổng hợp sự kiện', path: '/su-kien?trang-thai=da-ket-thuc' },
          { name: 'Chi tiết', path },
        ]}
      />
      <div className="container event-detail-grid report-grid">
        <article className="report">
          <div className="event-tags">
            <EventPill tone="red">Tổng hợp sự kiện</EventPill>
            <EventPill tone="plain">{report.topic}</EventPill>
          </div>
          <h1 className="report-title">{report.title}</h1>
          <p className="report-meta">
            <span>
              <CalendarOutlined /> <span className="label-long">Đăng ngày </span>
              {report.publishedAt}
            </span>
            <span className="report-editor">
              <UserOutlined /> Biên tập: {report.editor}
            </span>
            <span>
              <EyeOutlined /> {n.format(report.views)}
              <span className="label-long"> lượt xem</span>
            </span>
            <ShareLink url={absoluteUrl(path)} title={report.title} />
          </p>
          <p className="report-lead">{report.lead}</p>
          {/* ponytail: chưa có ảnh thật (Figma "Ảnh đại diện bài tổng hợp"); khi có thì thay bằng next/image. */}
          <div className="report-cover">
            <PictureOutlined />
            <span>Ảnh đại diện bài tổng hợp</span>
          </div>

          {event && (
            <div className="report-event">
              <DateBox date={event.date} small />
              <div>
                <small className="report-event-label">Sự kiện gốc</small>
                <strong>
                  <span className="label-long">Sự kiện: </span>
                  {event.title}
                </strong>
                <span>
                  {event.time} · {event.location}
                </span>
              </div>
              {/* Điện thoại: chỉ còn mũi tên, vùng bấm phủ cả thẻ (CSS ::after). */}
              <Link href={`/su-kien/${event.slug}`} className="dn-action" aria-label={`Xem sự kiện ${event.title}`}>
                <RightOutlined /> <span className="label-long">Xem sự kiện</span>
              </Link>
            </div>
          )}

          {s && (
            <ul className="report-stats">
              <li className="report-stat-extra">
                <strong>{s.registered}</strong> DN đăng ký
              </li>
              <li className="is-green">
                <strong>{s.attended}</strong> DN tham dự
              </li>
              <li className="is-green">
                <strong>{n.format(Math.round((s.attended / s.registered) * 1000) / 10)}%</strong> Tỷ lệ
                <span className="label-long"> tham dự</span>
              </li>
              <li className="is-blue">
                <strong>{s.questions}</strong> Câu hỏi<span className="label-long"> giải đáp</span>
              </li>
              <li className="is-gold report-stat-extra">
                <strong>{s.proposals}</strong> Kiến nghị chuyển xử lý
              </li>
            </ul>
          )}

          {/* Điện thoại: Figma mobile không có mục "Nội dung chính" → ẩn bằng CSS (.report-main). */}
          <section className="report-main">
            <h2>
              <span className="label-long">1. </span>Nội dung chính
            </h2>
            {report.mainContent.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
          <h2>
            <span className="label-long">2. </span>Kết quả và cam kết
          </h2>
          <ul>
            {report.results.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <h2 className="report-gallery-title">3. Hình ảnh sự kiện</h2>
          <ul className="report-gallery">
            {report.gallery.map((tone, i) => (
              <li key={i} className={`report-thumb is-${tone}`} aria-label={`Ảnh sự kiện ${i + 1} (chưa có ảnh)`}>
                <PictureOutlined />
              </li>
            ))}
          </ul>
          {report.documents.length > 0 && (
            <section className="report-docs">
              <h2>
                <span className="label-long">4. </span>Tài liệu
              </h2>
              <ul className="event-docs">
                {report.documents.map((d) => (
                  <li key={d.name}>
                    <FileOutlined />
                    <a href={d.href} download>
                      {d.name}
                    </a>
                    <span>{d.size}</span>
                    <a href={d.href} download className="event-doc-dl" aria-label={`Tải ${d.name}`}>
                      <DownloadOutlined />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ReportShare url={absoluteUrl(path)} />
        </article>

        <aside className="event-detail-side">
          <SectionCard title="Bài tổng hợp khác">
            <ul className="report-others">
              {others.map((r) => (
                <li key={r.slug}>
                  <span className={`report-thumb is-${r.thumb}`} aria-hidden="true">
                    <PictureOutlined />
                  </span>
                  <div>
                    <Link href={`/su-kien/tong-hop/${r.slug}`}>{r.title}</Link>
                    <small>Đăng {r.publishedAt}</small>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Sự kiện sắp diễn ra" className="report-upcoming">
            <ul className="event-related">
              {upcoming.map((e) => (
                <li key={e.slug}>
                  <DateBox date={e.date} small />
                  <div>
                    <Link href={`/su-kien/${e.slug}`}>{e.title}</Link>
                    <EventRegisterButton event={e} today={today} variant="primary-outline" size="sm" hideWhenClosed />
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        </aside>
      </div>
    </div>
  )
}
