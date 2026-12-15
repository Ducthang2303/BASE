'use client'

/**
 * "Sự kiện của tôi" (/su-kien/cua-toi, Figma 767:4154): sự kiện doanh nghiệp đã đăng ký, mã vé, lịch sử check-in.
 * Cột trái: Thống kê của tôi (đã đăng ký / đã tham dự) + Lọc (từ khoá tên hoặc mã vé, trạng thái đăng ký; lọc ngay khi đổi).
 * Cột phải: tab, thẻ; sự kiện đang diễn ra mà chưa check-in được tô viền xanh + nhắc quét QR + nút "Check-in bằng mã QR".
 * Điện thoại (Figma "Sự kiện của tôi" mobile): ẩn cột trái; dưới ô chọn Tất cả / Của tôi là dãy chip trạng thái đăng ký;
 * thẻ gọn: dòng mã vé ngắn (hoặc "✓ Check-in ..."), nhắc check-in ngắn, nút [Mã QR][Check-in] / Xem mã QR / Kết quả.
 * Danh sách đọc từ đăng ký (localStorage) nên toàn bộ là client; HTML server dùng đăng ký mẫu.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { BarChartOutlined, CheckOutlined, ClockCircleOutlined, EnvironmentOutlined, RightOutlined, ScanOutlined, SearchOutlined } from '@ant-design/icons'
import { Radio } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { dateKey, formatEventTime, type EventItem } from '@/core/services/public-events'
import type { Registration } from '@/core/services/event-registrations'
import { DateBox, EventPill, EventTags } from '@/features/su-kien/EventParts'
import { EventRegisterButton } from '@/features/su-kien/EventRegisterButton'
import { TicketIcon } from '@/features/su-kien/TicketIcon'
import { EventTabs } from '@/features/su-kien/EventTabs'
import { CheckInModal } from '@/features/su-kien/CheckInModal'
import { useRegistrations } from '@/features/su-kien/useRegistrations'

const PAGE_SIZE = 4
type StateFilter = 'all' | 'registered' | 'checked-in'

export function MyEventList({ events, today }: { events: EventItem[]; today: string }) {
  const registrations = useRegistrations()
  const [keyword, setKeyword] = useState('')
  const [state, setState] = useState<StateFilter>('all')
  const [page, setPage] = useState(1)

  const rows = useMemo(
    () =>
      registrations
        .flatMap((r) => {
          const e = events.find((x) => x.slug === r.slug)
          return e ? [{ r, e }] : []
        })
        // Đang diễn ra lên đầu (cần check-in), rồi sắp diễn ra gần nhất, cuối cùng đã diễn ra.
        .sort((a, b) => rank(a.e) - rank(b.e) || dateKey(a.e.date).localeCompare(dateKey(b.e.date))),
    [registrations, events],
  )
  const checkedIn = rows.filter((x) => x.r.checkedInAt).length

  const kw = normalizeText(keyword.trim())
  const list = rows.filter(
    ({ r, e }) =>
      (!kw || normalizeText(`${e.title} ${r.ticketCode}`).includes(kw)) &&
      (state === 'all' || (state === 'checked-in' ? !!r.checkedInAt : !r.checkedInAt)),
  )
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const pageItems = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <div className="dn-layout is-list is-mine">
      <aside className="dn-side">
        <section className="dn-panel">
          <h2 className="dn-panel-title">Thống kê của tôi</h2>
          <div className="dn-stats">
            <div>
              <strong>{rows.length}</strong>
              <span>Đã đăng ký</span>
            </div>
            <div className="is-green">
              <strong>{checkedIn}</strong>
              <span>Đã tham dự</span>
            </div>
          </div>
        </section>
        <section className="dn-panel dn-filter is-static">
          <h2 className="dn-panel-title">Lọc</h2>
          <AppInput
            clearable
            label="Từ khoá"
            leadingIcon={<SearchOutlined />}
            placeholder="Tên sự kiện, mã vé..."
            value={keyword}
            onChange={(v) => {
              setKeyword(v)
              setPage(1)
            }}
          />
          <fieldset className="dn-fieldset">
            <legend>Trạng thái đăng ký</legend>
            <Radio.Group
              className="dn-radios"
              value={state}
              onChange={(e) => {
                setState(e.target.value)
                setPage(1)
              }}
              options={[
                { value: 'all', label: `Tất cả (${rows.length})` },
                { value: 'registered', label: `Đã đăng ký (${rows.length - checkedIn})` },
                { value: 'checked-in', label: `Đã check-in (${checkedIn})` },
              ]}
            />
          </fieldset>
        </section>
      </aside>

      <div className="dn-main">
        <EventTabs current="mine" total={events.length} />
        {/* Chỉ điện thoại: chip trạng thái đăng ký (thay cột Lọc). */}
        <div className="dn-chips is-scroll" role="group" aria-label="Trạng thái đăng ký">
          {STATE_CHIPS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`dn-chip${state === value ? ' is-active' : ''}`}
              aria-pressed={state === value}
              onClick={() => {
                setState(value)
                setPage(1)
              }}
            >
              {label} ({value === 'all' ? rows.length : value === 'checked-in' ? checkedIn : rows.length - checkedIn})
            </button>
          ))}
        </div>
        {pageItems.length ? (
          <ul className="dn-list">
            {pageItems.map(({ r, e }) => (
              <li key={r.slug}>
                <MyEventCard event={e} registration={r} today={today} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="dn-empty">
            {rows.length ? 'Không có sự kiện phù hợp.' : 'Doanh nghiệp chưa đăng ký sự kiện nào.'}{' '}
            <Link href="/su-kien/danh-sach">Xem danh sách sự kiện</Link>
          </p>
        )}
        <div className="dn-pager">
          <span>
            Trang {current}/{pageCount}
          </span>
          {list.length > PAGE_SIZE && (
            <AppPagination total={list.length} pageIndex={current} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={(p) => setPage(p)} />
          )}
        </div>
      </div>
    </div>
  )
}

const STATE_CHIPS: [StateFilter, string][] = [
  ['all', 'Tất cả'],
  ['registered', 'Đã đăng ký'],
  ['checked-in', 'Đã check-in'],
]

const rank = (e: EventItem) => ['dang-dien-ra', 'sap-dien-ra', 'tam-hoan', 'da-ket-thuc'].indexOf(e.status)

function MyEventCard({ event: e, registration: r, today }: { event: EventItem; registration: Registration; today: string }) {
  const [checkInOpen, setCheckInOpen] = useState(false)
  const href = `/su-kien/${e.slug}`
  const needCheckIn = e.status === 'dang-dien-ra' && !r.checkedInAt

  return (
    <article className={`dn-card${needCheckIn ? ' is-live' : ''}`}>
      <DateBox date={e.date} />
      <div className="dn-card-body">
        <EventTags
          event={e}
          compact
          lead={
            <EventPill tone={r.checkedInAt ? 'green' : 'blue'} dot>
              {r.checkedInAt ? 'Đã check-in' : 'Đã đăng ký'}
            </EventPill>
          }
        />
        <h3 className="dn-card-title is-plain">
          <Link href={href}>{e.title}</Link>
        </h3>
        <p className="dn-card-meta">
          <span>
            <ClockCircleOutlined /> {formatEventTime(e)}
          </span>
          <span>
            <EnvironmentOutlined /> {e.location}
          </span>
        </p>
        <p className="dn-card-meta dn-d-only">
          <span>
            <TicketIcon />{' '}
            {r.checkedInAt
              ? `Check-in ${r.checkedInAt} · Mã vé ${r.ticketCode}`
              : `Mã vé ${r.ticketCode} · ${r.attendees.length} người · Đăng ký ${r.registeredAt}`}
          </span>
        </p>
        {/* Điện thoại: dòng ngắn theo Figma mobile. */}
        {r.checkedInAt ? (
          <p className="dn-card-meta dn-m-only is-checked">
            <span>
              <CheckOutlined /> Check-in {r.checkedInAt}
            </span>
          </p>
        ) : (
          <p className="dn-card-meta dn-m-only">
            <span>
              <TicketIcon /> Mã vé {r.ticketCode} · {r.attendees.length} người
            </span>
          </p>
        )}
        {needCheckIn && (
          <p className="dn-live-note dn-d-only">
            <ScanOutlined /> Sự kiện đang diễn ra – quét mã QR tại điểm check-in để xác nhận tham dự.
          </p>
        )}
      </div>
      {needCheckIn && (
        // Điện thoại: dòng nhắc ngắn, tràn hết bề ngang thẻ (dưới cả ô ngày) như Figma mobile.
        <p className="dn-live-note dn-m-only">
          <ScanOutlined /> Đang diễn ra – quét mã QR tại điểm check-in
        </p>
      )}
      <div className="dn-card-actions">
        {needCheckIn && (
          <AppButton
            variant="success"
            leadingIcon={<ScanOutlined />}
            label={
              <>
                <span className="label-long">Check-in bằng mã QR</span>
                <span className="label-short">Check-in</span>
              </>
            }
            className="dn-checkin-btn"
            block
            onClick={() => setCheckInOpen(true)}
          />
        )}
        {e.status === 'da-ket-thuc' ? (
          e.reportSlug && (
            <Link href={`/su-kien/tong-hop/${e.reportSlug}`} className="dn-action">
              <BarChartOutlined /> Kết quả sự kiện
            </Link>
          )
        ) : (
          <EventRegisterButton event={e} today={today} variant="primary-outline" block />
        )}
        {/* Điện thoại không có nút này (bấm tiêu đề để xem chi tiết) – Figma mobile. */}
        <Link href={href} className="dn-action dn-d-only">
          <RightOutlined /> Xem chi tiết
        </Link>
      </div>
      {/* Popup quét/nhập mã check-in → thành công/lỗi (Figma 767:4423..4490). */}
      {checkInOpen && <CheckInModal open event={e} onClose={() => setCheckInOpen(false)} />}
    </article>
  )
}
