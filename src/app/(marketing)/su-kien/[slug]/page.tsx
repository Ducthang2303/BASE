/**
 * Trang chi tiết sự kiện "/su-kien/[slug]" (Figma 767:3627, Người dùng DNNVV).
 * Bố cục: PageHero ("Chi tiết sự kiện" là chữ thường, <h1> là tên sự kiện trong khối đầu) → link quay lại →
 * khối đầu (ảnh bìa, nhãn, thông tin, số chỗ, EventActions) → 2 cột: trái Giới thiệu, Đối tượng, Chương trình,
 * Tài liệu, Liên hệ; phải Đăng ký tham dự + Sự kiện liên quan. Điện thoại: 1 cột.
 * Server Component; phần bấm được (đăng ký, lịch, thích, chia sẻ) là client island ở features/su-kien.
 * revalidate 1 giờ: "hôm nay" (khoá/mở nút đăng ký theo hạn) tính lúc dựng trang, không đóng băng từ lúc build.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  BankOutlined,
  BarChartOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  PictureOutlined,
  FileOutlined,
  FlagOutlined,
  LeftOutlined,
  MailOutlined,
  UserOutlined,
} from '@/shared/components/ui/icons'
import { Progress } from '@/shared/components/ui/antd'
import {
  EVENT_STATUS_LABELS,
  formatEventTime,
  getEventDetail,
  getEvents,
  getRelatedEvents,
  todayString,
} from '@/core/services/public-events'
import { absoluteUrl, buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { eventSchema } from '@/core/utils/helpers/seo-schema'
import { JsonLd } from '@/shared/components/seo/JsonLd'
import { PageHero } from '@/shared/components/ui/PageHero'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { DateBox, EventPill, EventStats, EventTags, STATUS_TONE } from '@/features/su-kien/EventParts'
import { EventActions } from '@/features/su-kien/PublicEventActions'
import { EventRegisterButton } from '@/features/su-kien/EventRegisterButton'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const event = await getEventDetail(slug)
  if (!event) notFound()
  return buildMetadata({ title: event.title, description: event.summary, path: `/su-kien/${slug}`, image: event.image })
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params
  const [event, related] = await Promise.all([getEventDetail(slug), getRelatedEvents(slug)])
  if (!event) notFound()
  const path = `/su-kien/${slug}`
  const today = todayString()
  const left = Math.max(0, event.capacity - event.registered)

  return (
    // ev-dn: phạm vi CSS chỉnh theo Figma màn Người dùng DNNVV (nút, cỡ chữ) – không ảnh hưởng trang khác.
    <div className="page-full ev-dn">
      <JsonLd data={eventSchema(event, path)} />
      <PageHero
        title="Chi tiết sự kiện"
        titleAs="p"
        breadcrumb={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Tin tức', path: '/tin-tuc' },
          { name: 'Sự kiện', path: '/su-kien' },
          { name: 'Chi tiết sự kiện', path },
        ]}
      />
      <div className="container event-detail">
        <Link href="/su-kien/danh-sach" className="event-back">
          <LeftOutlined /> Quay lại danh sách sự kiện
        </Link>

        <section className="event-head">
          <div className="event-cover">
            {/* ponytail: chưa có ảnh bìa thật (Figma "Ảnh bìa sự kiện (16:9)"); khi có thì thay bằng next/image. */}
            <PictureOutlined />
            <span>Ảnh bìa sự kiện (16:9)</span>
          </div>
          <div className="event-head-info">
            <EventTags event={event} />
            <h1 className="event-head-title">{event.title}</h1>
            <ul className="event-facts">
              <li>
                <ClockCircleOutlined /> {formatEventTime(event)}
              </li>
              <li>
                <BankOutlined /> Ban tổ chức: {event.organizer}
              </li>
              <li>
                <FlagOutlined /> Đối tượng: {event.audienceLabel}
              </li>
              <li>
                <EnvironmentOutlined /> {event.location}
              </li>
              <li>
                <CalendarOutlined /> Hạn đăng ký: {event.deadlineTime}, {event.deadline}
              </li>
              <li className="is-muted">
                <EventStats event={event} long />
              </li>
            </ul>
            <div className="event-seats">
              <div>
                <strong>
                  Đã đăng ký {event.registered}/{event.capacity} chỗ
                </strong>
                <span className={left ? 'is-left' : 'is-full'}>{left ? `Còn ${left} chỗ` : 'Hết chỗ'}</span>
              </div>
              <Progress
                percent={Math.round((event.registered / event.capacity) * 100)}
                showInfo={false}
                strokeColor="#1f8a4c"
                railColor="#e3edf5"
                size="small"
                aria-label="Tỷ lệ chỗ đã đăng ký"
              />
            </div>
            <EventActions event={event} today={today} url={absoluteUrl(path)} />
            {event.reportSlug && (
              <Link href={`/su-kien/tong-hop/${event.reportSlug}`} className="event-report-link">
                <BarChartOutlined /> Xem bài tổng hợp kết quả sự kiện
              </Link>
            )}
          </div>
        </section>

        <div className="event-detail-grid">
          <div className="event-detail-main">
            <SectionCard title="Giới thiệu sự kiện">
              <p className="event-text">{event.intro}</p>
            </SectionCard>
            <SectionCard title="Đối tượng tham dự">
              <ul className="event-bullets">
                {event.audience.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </SectionCard>
            {/* id: popup check-in thành công có nút "Xem chương trình" nhảy tới đây. */}
            <div id="chuong-trinh" className="event-anchor">
              <SectionCard title="Chương trình sự kiện">
                <div className="event-agenda-wrap">
                  <table className="event-agenda">
                    <thead>
                      <tr>
                        <th scope="col">Thời gian</th>
                        <th scope="col">Nội dung</th>
                        <th scope="col">Người trình bày</th>
                      </tr>
                    </thead>
                    <tbody>
                      {event.agenda.map((row) => (
                        <tr key={row.content}>
                          <td>{row.time}</td>
                          <td>
                            <strong>{row.content}</strong>
                          </td>
                          <td>{row.speaker}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </div>
            <SectionCard title="Tài liệu sự kiện">
              <ul className="event-docs">
                {event.documents.map((d) => (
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
            </SectionCard>
            {/* id: popup check-in lỗi có nút "Liên hệ ban tổ chức" nhảy tới đây. */}
            <div id="lien-he" className="event-anchor">
              <SectionCard title="Thông tin liên hệ ban tổ chức">
                <ul className="event-contact">
                  <li>
                    <MailOutlined /> Email: <a href={`mailto:${event.contact.email}`}>{event.contact.email}</a>
                  </li>
                  <li>
                    <UserOutlined /> Đầu mối: {event.contact.person}
                  </li>
                </ul>
              </SectionCard>
            </div>
          </div>

          <aside className="event-detail-side">
            <SectionCard title="Đăng ký tham dự">
              <p className="event-text is-small">
                Đăng ký bằng tài khoản doanh nghiệp. Sau khi đăng ký, hệ thống gửi email xác nhận kèm mã QR để check-in
                tại sự kiện.
              </p>
              <dl className="event-register-facts">
                <div>
                  <dt>Hạn đăng ký</dt>
                  <dd>{event.deadline}</dd>
                </div>
                <div>
                  <dt>Số chỗ còn lại</dt>
                  <dd>{left}</dd>
                </div>
                <div>
                  <dt>Nhắc lịch</dt>
                  <dd>Trước 1 ngày qua email</dd>
                </div>
              </dl>
              <EventRegisterButton event={event} today={today} size="lg" block />
            </SectionCard>
            <SectionCard title="Sự kiện liên quan">
              <ul className="event-related">
                {related.map((r) => (
                  <li key={r.slug}>
                    <DateBox date={r.date} small />
                    <div>
                      <Link href={`/su-kien/${r.slug}`}>{r.title}</Link>
                      <EventPill tone={STATUS_TONE[r.status]} dot>
                        {EVENT_STATUS_LABELS[r.status]}
                      </EventPill>
                    </div>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </aside>
        </div>
      </div>
    </div>
  )
}
