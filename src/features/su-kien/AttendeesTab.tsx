'use client'

/**
 * Tab "Doanh nghiệp tham dự / đăng ký" trong chi tiết sự kiện (Figma "Chi tiết sự kiện – DN tham dự").
 * - Ô số liệu, chip lọc (Tất cả / Đã tham gia / Chưa check-in; điện thoại thêm "Đã huỷ" thay ô số liệu huỷ theo Figma mobile),
 *   ô tìm, bảng + phân trang; điện thoại thành thẻ.
 * - Bấm 👁 mở "Chi tiết doanh nghiệp" (modal trên máy tính, bottom sheet trên cảm ứng qua EventDialog).
 * - Cột bên: nút soạn bài tổng hợp (Figma vẽ nút luôn sáng: chưa kết thúc thì bấm báo lý do thay vì disabled),
 *   biểu đồ check-in theo khung giờ, lịch sử.
 */

import { useMemo, useState } from 'react'
import type { EventAttendee, EventItem } from '@/core/types/event'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH } from '@/features/su-kien/EventShell'
import { EventDialog } from '@/features/su-kien/EventDialog'
import { evPagerItem, EvTag, HistoryList, InfoGrid } from '@/features/su-kien/parts'

const PAGE_SIZE = 5

/** cancelled: chip "Đã huỷ" chỉ có trên điện thoại (Figma mobile; máy tính xem số huỷ ở ô số liệu). */
type Filter = 'all' | 'checked' | 'waiting' | 'cancelled'

const checkedCount = (a: EventAttendee) => a.people.filter((p) => p.checkinAt).length

/** Trạng thái check-in của một doanh nghiệp: đủ / một phần / chưa. */
function checkinTag(a: EventAttendee) {
  const n = checkedCount(a)
  if (a.cancelled) return <EvTag tone="muted" label="Đã huỷ" />
  if (n === 0) return <EvTag tone="muted" label="Chưa check-in" />
  if (n < a.people.length) return <EvTag tone="warning" label="Check-in một phần" />
  return <EvTag tone="success" label="Đã check-in" />
}

export function AttendeesTab({ event }: { event: EventItem }) {
  const { message } = App.useApp()
  const touch = useIsTouch()
  const [filter, setFilter] = useState<Filter>('all')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState<EventAttendee | null>(null)
  const ended = event.status === 'finished'
  const all = useMemo(() => (event.attendees ?? []).filter((a) => !a.cancelled), [event.attendees])
  const cancelled = (event.attendees ?? []).length - all.length

  const list = useMemo(() => {
    const kw = normalizeText(keyword)
    const source = filter === 'cancelled' ? (event.attendees ?? []).filter((a) => a.cancelled) : all
    return source.filter(
      (a) =>
        (filter === 'all' || filter === 'cancelled' || (filter === 'checked' ? checkedCount(a) > 0 : checkedCount(a) === 0)) &&
        (!kw || normalizeText(`${a.company} ${a.taxCode} ${a.people.map((p) => p.name).join(' ')}`).includes(kw)),
    )
  }, [all, event.attendees, filter, keyword])
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Số liệu tổng lấy từ sự kiện (dữ liệu thật có hàng trăm DN); danh sách mẫu chỉ là vài dòng minh hoạ.
  const registered = event.registered
  const checked = event.checkedIn ?? 0
  const chips: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: registered + cancelled },
    { key: 'checked', label: 'Đã tham gia', count: checked },
    { key: 'waiting', label: 'Chưa check-in', count: registered - checked },
    { key: 'cancelled', label: 'Đã huỷ', count: cancelled },
  ]

  const firstCheckin = (a: EventAttendee) => a.people.find((p) => p.checkinAt)
  const columns: TableColumnsType<EventAttendee> = [
    // Độ rộng cột theo Figma: STT 48 căn giữa, Người tham dự 150, Check-in 120, Trạng thái 150, cột xem 52.
    { title: 'STT', key: 'i', width: 48, align: 'center', render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1 },
    {
      title: 'Doanh nghiệp',
      key: 'company',
      render: (_, a) => (
        <div className="ev-cell-title">
          <button type="button" className="ev-link-btn" onClick={() => setViewing(a)}>
            {a.company}
          </button>
          <span>MST: {a.taxCode}</span>
        </div>
      ),
    },
    {
      title: 'Người tham dự',
      key: 'person',
      width: 150,
      render: (_, a) => `${a.people[0]?.name ?? '—'}${a.people.length > 1 ? ` +${a.people.length - 1}` : ''}`,
    },
    {
      title: 'Số người',
      key: 'count',
      width: 80,
      align: 'center',
      render: (_, a) => (ended ? `${checkedCount(a)}/${a.people.length}` : a.people.length),
    },
    {
      title: 'Check-in',
      key: 'checkin',
      width: 120,
      render: (_, a) => {
        const p = firstCheckin(a)
        return p ? (
          <div className="ev-cell-checkin">
            <strong>{p.checkinAt}</strong>
            <span>{p.checkinNote}</span>
          </div>
        ) : (
          <span className="ev-muted">—</span>
        )
      },
    },
    { title: 'Trạng thái', key: 'status', width: 150, render: (_, a) => checkinTag(a) },
    {
      title: '',
      key: 'view',
      width: 52,
      render: (_, a) => (
        <AppButton
          size="sm"
          variant="secondary-outline"
          className="ev-icon-btn"
          aria-label="Xem chi tiết doanh nghiệp"
          leadingIcon={<SvgIcon name="eye" />}
          onClick={() => setViewing(a)}
        />
      ),
    },
  ]

  const maxSlot = Math.max(1, ...(event.checkinSlots ?? []).map((s) => s.count))
  const peakSlot = event.checkinSlots?.reduce((a, b) => (b.count > a.count ? b : a))
  // Cao điểm "08:00 – 08:30": giờ kết thúc là nhãn khung kế tiếp; khung cuối thì ghi "30 phút" như trước.
  const peakEnd = peakSlot && event.checkinSlots?.[event.checkinSlots.indexOf(peakSlot) + 1]?.label

  return (
    <div className="ev-layout">
      <div className="ev-main">
        <div className="ev-mini-stats">
          <div>
            <strong>{registered}</strong>
            <span>Doanh nghiệp đăng ký</span>
            {event.registeredPeople && <small>{event.registeredPeople} người</small>}
          </div>
          {ended && (
            <>
              <div className="is-success">
                <strong>{checked}</strong>
                <span>Đã tham gia (check-in)</span>
                <small>
                  {((checked / Math.max(registered, 1)) * 100).toFixed(1).replace('.', ',')}% · {event.checkedInPeople} người
                </small>
              </div>
              <div className="is-warning">
                <strong>{registered - checked}</strong>
                <span>Chưa check-in</span>
              </div>
            </>
          )}
          {/* Điện thoại: số huỷ chuyển thành chip "Đã huỷ" (Figma mobile) nên ẩn ô này. */}
          <div className="ev-desktop-only">
            <strong>{cancelled}</strong>
            <span>Đã huỷ</span>
          </div>
        </div>

        <div className="ev-toolbar">
          <div className="ev-chips" role="group" aria-label="Lọc doanh nghiệp">
            {(ended ? chips : chips.slice(0, 1)).map((c) => (
              <button
                key={c.key}
                type="button"
                className={`ev-chip${filter === c.key ? ' is-active' : ''}${c.key === 'cancelled' ? ' ev-mobile-only' : ''}`}
                aria-pressed={filter === c.key}
                onClick={() => {
                  setFilter(c.key)
                  setPage(1)
                }}
              >
                {c.label} ({c.count})
              </button>
            ))}
          </div>
          <AppSearch
            icon={<SvgIcon name="search" />}
            placeholder="Tên DN, MST, người tham dự…"
            value={keyword}
            onChange={(v) => {
              setKeyword(v)
              setPage(1)
            }}
          />
        </div>

        <SectionCard
          title={ended ? 'Doanh nghiệp đã tham gia (check-in)' : 'Doanh nghiệp đăng ký'}
          className="ev-card"
          extra={
            // Figma mobile chỉ ghi số DN; số người chỉ hiện trên máy tính.
            <span className="ev-card-extra">
              {ended ? checked : registered} DN
              <span className="ev-desktop-only"> · {(ended ? event.checkedInPeople : event.registeredPeople) ?? 0} người</span>
            </span>
          }
        >
          <div className="ev-table">
            <Table<EventAttendee>
              rowKey="id"
              columns={columns}
              dataSource={pageItems}
              pagination={false}
              rowHoverable={!touch}
              rowClassName={(_, i) => (i % 2 ? 'is-alt' : '')}
              locale={{ emptyText: 'Không có doanh nghiệp phù hợp' }}
            />
          </div>
          <ul className="ev-cards">
            {pageItems.map((a) => (
              <li key={a.id}>
                {/* Figma mobile: 3 dòng – tên + ›; người tham dự; giờ check-in (xanh lá) + thẻ trạng thái bên phải. */}
                <button type="button" className="ev-attendee-row" onClick={() => setViewing(a)}>
                  <span>
                    <strong>{a.company}</strong>
                    <SvgIcon name="chevron-right" className="ev-attendee-go" />
                  </span>
                  <span>
                    <SvgIcon name="user-14" size={14} />
                    {a.people[0]?.name}
                    {a.people.length > 1 ? ` +${a.people.length - 1}` : ''} · {ended ? `${checkedCount(a)}/${a.people.length}` : a.people.length}
                  </span>
                  <span className="is-success">
                    {firstCheckin(a) && (
                      <>
                        <SvgIcon name="scan-14" size={14} />
                        {firstCheckin(a)!.checkinAt} · {firstCheckin(a)!.checkinNote}
                      </>
                    )}
                    {checkinTag(a)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="ev-table-foot">
            <span>
              Hiển thị {list.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, list.length)} / {list.length}
            </span>
            <AppPagination total={list.length} pageIndex={page} pageSize={PAGE_SIZE} showTotal={false} showJump={false} itemRender={evPagerItem} onChange={setPage} />
          </div>
        </SectionCard>
      </div>

      <aside className="ev-aside">
        <SectionCard title="Thao tác" className="ev-card is-actions">
          {/* Bài tổng hợp chỉ soạn được sau khi sự kiện kết thúc (quy trình B13 trong Figma). Figma vẽ nút bình thường
              (không xám) nên không dùng disabled của antd: chưa kết thúc thì aria-disabled + báo khi bấm. */}
          <AppButton
            variant="primary-outline"
            block
            leadingIcon={<SvgIcon name="edit" />}
            label={ended ? 'Soạn bài tổng hợp' : 'Soạn bài tổng hợp (sau khi kết thúc)'}
            href={ended ? `${EVENTS_PATH}/${event.id}/tong-hop` : undefined}
            aria-disabled={!ended || undefined}
            onClick={ended ? undefined : () => message.info('Soạn bài tổng hợp sau khi sự kiện kết thúc')}
          />
        </SectionCard>
        {event.checkinSlots && peakSlot && (
          <SectionCard title="Check-in theo khung giờ" className="ev-card">
            <div className="ev-chart" role="img" aria-label="Biểu đồ số lượt check-in theo khung giờ">
              {event.checkinSlots.map((s) => (
                <div key={s.label} className={`ev-bar${s === peakSlot ? ' is-peak' : ''}`}>
                  <span>{s.count}</span>
                  {/* Cao theo px (tỉ lệ × --bar-max: 92 máy tính, 83 điện thoại); % cao làm cột tràn chỗ nhãn. */}
                  <i style={{ '--h': s.count / maxSlot } as React.CSSProperties} />
                  <small>{s.label}</small>
                </div>
              ))}
            </div>
            <p className="ev-muted ev-chart-note">
              Cao điểm {peakSlot.label} – {peakEnd ?? '30 phút'}
            </p>
          </SectionCard>
        )}
        <SectionCard title="Lịch sử xử lý" className="ev-card">
          <HistoryList items={event.history} />
        </SectionCard>
      </aside>

      <EventDialog
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Chi tiết doanh nghiệp"
        actions={
          <>
            <AppButton
              variant="primary-outline"
              block
              leadingIcon={<SvgIcon name="history" />}
              label="Lịch sử tham dự"
              onClick={() => message.info('Lịch sử tham dự sẽ hiển thị khi có API')}
            />
            <AppButton block label="Đóng" onClick={() => setViewing(null)} />
          </>
        }
      >
        {viewing && (
          <div className="ev-attendee">
            <span>{checkinTag(viewing)}</span>
            <strong className="ev-attendee-name">{viewing.company}</strong>
            <InfoGrid
              items={[
                ['MST', viewing.taxCode],
                ['Tỉnh/TP', viewing.province],
                ['Đăng ký', viewing.registeredAt],
                ['Email nhắc lịch', viewing.reminderSentAt && `Đã gửi ${viewing.reminderSentAt}`],
              ]}
            />
            <p className="ev-attendee-sub">
              Người tham dự ({checkedCount(viewing)}/{viewing.people.length} đã check-in)
            </p>
            <ul className="ev-people">
              {viewing.people.map((p) => (
                <li key={p.name}>
                  <strong>
                    {p.name} · {p.role}
                  </strong>
                  {p.checkinAt ? (
                    <span className="is-success">
                      <SvgIcon name="check-14" size={14} /> Check-in {p.checkinAt} · {p.checkinNote}
                    </span>
                  ) : (
                    <span className="ev-muted">Chưa check-in</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </EventDialog>
    </div>
  )
}
