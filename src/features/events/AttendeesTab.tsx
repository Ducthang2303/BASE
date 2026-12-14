'use client'

/**
 * Tab "Doanh nghiệp tham dự / đăng ký" trong chi tiết sự kiện (Figma "Chi tiết sự kiện – DN tham dự").
 * - Ô số liệu, chip lọc (Tất cả / Đã tham gia / Chưa check-in), ô tìm, bảng + phân trang; điện thoại thành thẻ.
 * - Bấm 👁 mở "Chi tiết doanh nghiệp" (modal trên máy tính, bottom sheet trên cảm ứng qua EventDialog).
 * - Cột bên: nút soạn bài tổng hợp (chỉ bật khi sự kiện đã kết thúc), biểu đồ check-in theo khung giờ, lịch sử.
 */

import { useMemo, useState } from 'react'
import { CheckOutlined, EditOutlined, EyeOutlined, HistoryOutlined } from '@ant-design/icons'
import type { EventAttendee, EventItem } from '@/core/types/event'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH } from '@/features/events/EventShell'
import { EventDialog } from '@/features/events/EventDialog'
import { EvTag, HistoryList, InfoGrid } from '@/features/events/parts'

const PAGE_SIZE = 5

type Filter = 'all' | 'checked' | 'waiting'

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
    return all.filter(
      (a) =>
        (filter === 'all' || (filter === 'checked' ? checkedCount(a) > 0 : checkedCount(a) === 0)) &&
        (!kw || normalizeText(`${a.company} ${a.taxCode} ${a.people.map((p) => p.name).join(' ')}`).includes(kw)),
    )
  }, [all, filter, keyword])
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Số liệu tổng lấy từ sự kiện (dữ liệu thật có hàng trăm DN); danh sách mẫu chỉ là vài dòng minh hoạ.
  const registered = event.registered
  const checked = event.checkedIn ?? 0
  const chips: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: registered + cancelled },
    { key: 'checked', label: 'Đã tham gia', count: checked },
    { key: 'waiting', label: 'Chưa check-in', count: registered - checked },
  ]

  const firstCheckin = (a: EventAttendee) => a.people.find((p) => p.checkinAt)
  const columns: TableColumnsType<EventAttendee> = [
    { title: 'STT', key: 'i', width: 56, render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1 },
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
      width: 110,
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
    { title: 'Trạng thái', key: 'status', width: 170, render: (_, a) => checkinTag(a) },
    {
      title: '',
      key: 'view',
      width: 56,
      render: (_, a) => (
        <AppButton
          size="sm"
          variant="secondary-outline"
          className="ev-icon-btn"
          aria-label="Xem chi tiết doanh nghiệp"
          leadingIcon={<EyeOutlined />}
          onClick={() => setViewing(a)}
        />
      ),
    },
  ]

  const maxSlot = Math.max(1, ...(event.checkinSlots ?? []).map((s) => s.count))
  const peakSlot = event.checkinSlots?.reduce((a, b) => (b.count > a.count ? b : a))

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
          <div>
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
                className={`ev-chip${filter === c.key ? ' is-active' : ''}`}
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
            <span className="ev-card-extra">
              {ended ? `${checked} DN · ${event.checkedInPeople ?? 0} người` : `${registered} DN · ${event.registeredPeople ?? 0} người`}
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
              locale={{ emptyText: 'Không có doanh nghiệp phù hợp' }}
            />
          </div>
          <ul className="ev-cards">
            {pageItems.map((a) => (
              <li key={a.id}>
                <button type="button" className="ev-attendee-row" onClick={() => setViewing(a)}>
                  <strong>{a.company}</strong>
                  <span>
                    {a.people[0]?.name}
                    {a.people.length > 1 ? ` +${a.people.length - 1}` : ''} · {ended ? `${checkedCount(a)}/${a.people.length}` : a.people.length}
                  </span>
                  {checkinTag(a)}
                </button>
              </li>
            ))}
          </ul>
          <div className="ev-table-foot">
            <span>
              Hiển thị {list.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, list.length)} / {list.length}
            </span>
            <AppPagination total={list.length} pageIndex={page} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={setPage} />
          </div>
        </SectionCard>
      </div>

      <aside className="ev-aside">
        <SectionCard title="Thao tác" className="ev-card">
          {/* Bài tổng hợp chỉ soạn được sau khi sự kiện kết thúc (quy trình B13 trong Figma). */}
          <AppButton
            variant="primary-outline"
            block
            leadingIcon={<EditOutlined />}
            label={ended ? 'Soạn bài tổng hợp' : 'Soạn bài tổng hợp (sau khi kết thúc)'}
            href={ended ? `${EVENTS_PATH}/${event.id}/tong-hop` : undefined}
            disabled={!ended}
          />
        </SectionCard>
        {event.checkinSlots && peakSlot && (
          <SectionCard title="Check-in theo khung giờ" className="ev-card">
            <div className="ev-chart" role="img" aria-label="Biểu đồ số lượt check-in theo khung giờ">
              {event.checkinSlots.map((s) => (
                <div key={s.label} className={`ev-bar${s === peakSlot ? ' is-peak' : ''}`}>
                  <span>{s.count}</span>
                  <i style={{ height: `${(s.count / maxSlot) * 100}%` }} />
                  <small>{s.label}</small>
                </div>
              ))}
            </div>
            <p className="ev-muted ev-chart-note">Cao điểm {peakSlot.label} – 30 phút</p>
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
              leadingIcon={<HistoryOutlined />}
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
                      <CheckOutlined /> Check-in {p.checkinAt} · {p.checkinNote}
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
