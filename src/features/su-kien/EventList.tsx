'use client'

/**
 * Màn "Quản lý sự kiện" (route /quan-ly-su-kien, Figma "SK – Quản lý sự kiện (danh sách) - [BTV]").
 * - Ô thống kê theo trạng thái (bấm để lọc), khối Tìm kiếm, bảng sự kiện + phân trang, hộp thoại thao tác.
 * - Điện thoại (≤ 860px, Figma mobile): ô tìm lên đầu, ô thống kê thành hàng chip cuộn ngang, nút "Thêm mới"
 *   rộng dưới chip (thay nút ở dải tiêu đề), bảng thành thẻ; bảng và thẻ
 *   render cùng dữ liệu, CSS chọn cái hiện (không rẽ nhánh lúc render, tránh lệch hydrate).
 * - Bộ lọc chỉ áp khi bấm "Tìm kiếm" (giống Figma có nút riêng); ô thống kê lọc ngay.
 * ponytail: dữ liệu mẫu trong state, thao tác chỉ đổi state; nối API thì thay getEvents + onDone.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  EVENT_OPTIONS,
  FORMAT_LABEL,
  PHASE_META,
  STATUS_META,
  SUMMARY_META,
  getEvents,
} from '@/core/services/events'
import type { EventItem, EventStatus, SummaryStatus } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Drawer, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH, EventShell } from '@/features/su-kien/EventShell'
import { downloadCsv, evPagerItem, EvTag } from '@/features/su-kien/parts'
import { EventActionDialogs, type EventActionTarget } from '@/features/su-kien/EventActions'
import { SHEET } from '@/features/su-kien/EventDialog'

const PAGE_SIZE = 8

/** Ô thống kê: key 'waiting-summary' = đã diễn ra nhưng chưa có bài tổng hợp (Figma ô cuối). */
type StatKey = 'all' | EventStatus | 'waiting-summary'
const STATS: { key: StatKey; label: string; tone: string }[] = [
  { key: 'all', label: 'Tất cả', tone: 'muted' },
  { key: 'draft', label: 'Nháp', tone: 'muted' },
  { key: 'pending', label: 'Chờ phê duyệt', tone: 'warning' },
  { key: 'rejected', label: 'Từ chối', tone: 'danger' },
  { key: 'approved', label: 'Đã phê duyệt · chờ đăng', tone: 'primary' },
  { key: 'published', label: 'Đã đăng tải', tone: 'success' },
  { key: 'waiting-summary', label: 'Đã diễn ra · chờ bài tổng hợp', tone: 'dark' },
]

const matchStat = (e: EventItem, key: StatKey) =>
  key === 'all' || (key === 'waiting-summary' ? e.status === 'finished' && e.summary !== 'published' : e.status === key)

type Filters = { keyword: string; status: EventStatus | null; format: string | null; field: string | null; summary: SummaryStatus | null; range: string }
const EMPTY: Filters = { keyword: '', status: null, format: null, field: null, summary: null, range: '' }

// "dd/mm/yyyy" → số yyyymmdd để so sánh khoảng ngày (dữ liệu mẫu để ngày dạng hiển thị).
const dateNum = (s: string) => Number(s.trim().split('/').reverse().join(''))

function applyFilters(list: EventItem[], f: Filters) {
  const kw = f.keyword.trim().toLowerCase()
  const [from, to] = f.range ? f.range.split(' - ').map(dateNum) : []
  return list.filter(
    (e) =>
      (!kw || `${e.title} ${e.organizer}`.toLowerCase().includes(kw)) &&
      (!f.status || e.status === f.status) &&
      (!f.format || e.format === f.format) &&
      (!f.field || e.field === f.field) &&
      (!f.summary || e.summary === f.summary) &&
      (!from || (!!e.startDate && dateNum(e.startDate) >= from && dateNum(e.startDate) <= to)),
  )
}

const toOptions = (rec: Record<string, { label: string } | string>) =>
  Object.entries(rec).map(([value, v]) => ({ value, label: typeof v === 'string' ? v : v.label }))

function exportCsv(list: EventItem[]) {
  downloadCsv('danh-sach-su-kien.csv', [
    ['Sự kiện', 'Ban tổ chức', 'Thời gian diễn ra', 'Đăng ký', 'Trạng thái', 'Bài tổng hợp'],
    ...list.map((e) => [
      e.title,
      e.organizer,
      e.timeText ?? '',
      e.capacity ? `${e.registeredPeople ?? e.registered}/${e.capacity}` : '',
      STATUS_META[e.status].label,
      e.status === 'finished' ? SUMMARY_META[e.summary].label : '',
    ]),
  ])
}

export function EventList() {
  const { message } = App.useApp()
  const touch = useIsTouch()
  const [events, setEvents] = useState(getEvents)
  const [stat, setStat] = useState<StatKey>('all')
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [target, setTarget] = useState<EventActionTarget>(null)
  const [sheetEvent, setSheetEvent] = useState<EventItem | null>(null)

  const filtered = useMemo(
    () => applyFilters(events, filters).filter((e) => matchStat(e, stat)),
    [events, filters, stat],
  )
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const setField = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }))
  // Đổi bộ lọc thì về trang 1: trang hiện tại có thể vượt quá số trang mới.
  const search = () => {
    setFilters(draft)
    setPage(1)
  }
  const reset = () => {
    setDraft(EMPTY)
    setFilters(EMPTY)
    setStat('all')
    setPage(1)
  }

  const onDone = (kind: string, ev: EventItem) => {
    if (kind === 'delete') {
      setEvents((list) => list.filter((e) => e.id !== ev.id))
      message.success('Đã xoá sự kiện')
      return
    }
    const status: EventStatus = kind === 'submit' ? 'pending' : 'published'
    setEvents((list) =>
      list.map((e) => (e.id === ev.id ? { ...e, status, phase: status === 'published' ? 'upcoming' : e.phase } : e)),
    )
    message.success(kind === 'submit' ? 'Đã gửi phê duyệt' : 'Đã đăng tải sự kiện lên Cổng')
  }

  const detail = (e: EventItem) => `${EVENTS_PATH}/${e.id}`

  /** Nút thao tác theo trạng thái, đúng như cột "Thao tác" của Figma. */
  const rowActions = (e: EventItem) => {
    const icon = (title: string, node: React.ReactNode, onClick?: () => void, href?: string, cls = '') => (
      <AppButton
        key={title}
        size="sm"
        variant="secondary-outline"
        className={`ev-icon-btn ${cls}`}
        aria-label={title}
        title={title}
        leadingIcon={node}
        href={href}
        onClick={onClick}
      />
    )
    const view = icon('Xem chi tiết', <SvgIcon name="eye" />, undefined, detail(e))
    switch (e.status) {
      case 'draft':
      case 'rejected':
        return [
          view,
          icon('Sửa', <SvgIcon name="edit" />, undefined, `${detail(e)}/sua`),
          icon('Gửi duyệt', <SvgIcon name="send" />, () => setTarget({ kind: 'submit', event: e })),
          icon('Xoá', <SvgIcon name="trash" />, () => setTarget({ kind: 'delete', event: e }), undefined, 'is-danger'),
        ]
      case 'approved':
        return [view, icon('Đăng tải', <SvgIcon name="globe" />, () => setTarget({ kind: 'publish', event: e }), undefined, 'is-success')]
      case 'finished':
        if (e.summary === 'none')
          return [
            // Figma hàng này dùng icon mắt (xem DN tham dự), không phải icon nhóm người.
            icon('Doanh nghiệp tham dự', <SvgIcon name="eye" />, undefined, `${detail(e)}?tab=attendees`),
            <AppButton key="new" size="sm" leadingIcon={<SvgIcon name="plus" />} label="Tạo bài tổng hợp" href={`${detail(e)}/tong-hop`} />,
          ]
        if (e.summary === 'approved')
          return [
            view,
            <AppButton key="post" size="sm" variant="success" leadingIcon={<SvgIcon name="globe" />} label="Đăng bài" href={`${detail(e)}?tab=summary`} />,
          ]
        return [view]
      default:
        return [view]
    }
  }

  const columns: TableColumnsType<EventItem> = [
    {
      title: 'Sự kiện',
      key: 'title',
      render: (_, e) => (
        <div className="ev-cell-title">
          <Link href={detail(e)}>{e.title}</Link>
          <span>{e.organizer}</span>
        </div>
      ),
    },
    // Chưa có thời gian: "—" căn giữa ô như Figma.
    { title: 'Thời gian diễn ra', key: 'time', width: 170, render: (_, e) => e.timeText ?? <span className="ev-muted ev-cell-empty">—</span> },
    {
      title: 'Đăng ký / tham dự',
      key: 'reg',
      width: 110,
      align: 'center',
      render: (_, e) =>
        e.status === 'finished' && e.checkedIn !== undefined
          ? `${e.checkedIn}/${e.registered}`
          : e.status === 'published' || e.status === 'approved'
            ? `${e.registeredPeople ?? e.registered}/${e.capacity}`
            : '—',
    },
    {
      title: 'Trạng thái sự kiện',
      key: 'status',
      width: 190,
      render: (_, e) => <EvTag {...STATUS_META[e.status]} />,
    },
    {
      title: 'Bài tổng hợp',
      key: 'summary',
      width: 170,
      render: (_, e) => (e.status === 'finished' ? <EvTag {...SUMMARY_META[e.summary]} /> : <span className="ev-muted">—</span>),
    },
    // 230px (Figma 210): đủ chỗ nút 👁 + "Tạo bài tổng hợp" trên một hàng với chữ 14px của antd.
    { title: 'Thao tác', key: 'actions', width: 230, render: (_, e) => <div className="ev-row-actions">{rowActions(e)}</div> },
  ]

  return (
    <EventShell
      title="Quản lý sự kiện"
      subnav
      crumbs={[{ name: 'Quản lý sự kiện' }]}
      backHref="/"
      // In / Excel không hợp với màn nhỏ; "Thêm mới" trên điện thoại là nút rộng dưới hàng chip (Figma mobile).
      actions={
        <>
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="print" />} label="In danh sách" onClick={() => window.print()} />
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="xls" />} label="Kết xuất Excel" onClick={() => exportCsv(filtered)} />
          {/* Điện thoại: nút này chuyển xuống dưới hàng chip (Figma mobile), xem .ev-list-add bên dưới. */}
          <AppButton className="ev-desktop-only" leadingIcon={<SvgIcon name="plus" />} label="Thêm mới sự kiện" href={`${EVENTS_PATH}/them-moi`} />
        </>
      }
    >
      <h2 className="ev-section-title">Thống kê sự kiện</h2>
      <div className="ev-stats" role="group" aria-label="Lọc theo trạng thái">
        {STATS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`ev-stat ev-stat--${s.tone}${stat === s.key ? ' is-active' : ''}`}
            aria-pressed={stat === s.key}
            onClick={() => {
              setStat(s.key)
              setPage(1)
            }}
          >
            <strong>{events.filter((e) => matchStat(e, s.key)).length}</strong>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <div className="ev-mobile-only ev-list-add">
        <AppButton block leadingIcon={<SvgIcon name="plus" />} label="Thêm mới sự kiện" href={`${EVENTS_PATH}/them-moi`} />
      </div>

      <SectionCard title="Tìm kiếm" className="ev-card ev-search-card">
        <form
          className={`ev-search${showFilters ? ' is-open' : ''}`}
          onSubmit={(e) => {
            e.preventDefault()
            search()
          }}
        >
          <AppInput
            clearable
            label="Từ khoá"
            type="search"
            leadingIcon={<SvgIcon name="search" />}
            placeholder="Tên sự kiện, ban tổ chức…"
            value={draft.keyword}
            onChange={(v) => setField('keyword', v)}
          />
          <AppButton
            className="ev-filter-toggle"
            variant="primary-outline"
            aria-label="Bộ lọc"
            aria-expanded={showFilters}
            leadingIcon={<SvgIcon name="filter" size={20} />}
            onClick={() => setShowFilters((v) => !v)}
          />
          <AppSelect
            label="Trạng thái"
            placeholder="Tất cả"
            options={toOptions(STATUS_META)}
            value={draft.status}
            onChange={(v) => setField('status', v as EventStatus | null)}
          />
          <AppSelect
            label="Hình thức"
            placeholder="Tất cả"
            options={toOptions(FORMAT_LABEL)}
            value={draft.format}
            onChange={(v) => setField('format', v as string | null)}
          />
          <AppSelect
            label="Lĩnh vực"
            placeholder="Tất cả"
            options={EVENT_OPTIONS.field.map((f) => ({ value: f, label: f }))}
            value={draft.field}
            onChange={(v) => setField('field', v as string | null)}
          />
          <AppSelect
            label="Bài tổng hợp"
            placeholder="Tất cả"
            options={toOptions(SUMMARY_META)}
            value={draft.summary}
            onChange={(v) => setField('summary', v as SummaryStatus | null)}
          />
          <AppInputDate
            label="Thời gian diễn ra"
            type="daterangepicker"
            value={draft.range}
            onChange={(v) => setField('range', v)}
          />
          <div className="ev-search-buttons">
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="undo" />} label="Đặt lại" onClick={reset} />
            <AppButton type="submit" leadingIcon={<SvgIcon name="search" />} label="Tìm kiếm" />
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Danh sách sự kiện" className="ev-card ev-list-card">
        <div className="ev-table">
          <Table<EventItem>
            rowKey="id"
            columns={columns}
            dataSource={pageItems}
            pagination={false}
            bordered={false}
            // Cảm ứng: tắt hiệu ứng rê chuột, iOS nuốt lần chạm đầu nếu hàng đổi khi "hover" (docs/mobile-app.md).
            rowHoverable={!touch}
            // Hàng "đã diễn ra, chưa có bài" tô vàng; các hàng chẵn còn lại nền #fafcfe (Figma).
            rowClassName={(e, i) => (e.status === 'finished' && e.summary === 'none' ? 'is-highlight' : i % 2 ? 'is-alt' : '')}
            locale={{ emptyText: 'Không có sự kiện phù hợp' }}
          />
        </div>

        <ul className="ev-cards">
          {pageItems.map((e) => {
            const ongoing = e.status === 'published' && e.phase === 'ongoing'
            const finished = e.status === 'finished'
            return (
              <li key={e.id} className="ev-mcard">
                <div className="ev-mcard-tags">
                  <EvTag {...STATUS_META[e.status]} />
                  {/* Thẻ giai đoạn trên thẻ danh sách không có chấm (Figma mobile); sheet và chi tiết vẫn có. */}
                  {e.phase && e.status === 'published' && <EvTag {...PHASE_META[e.phase]} dot={false} />}
                  <Link href={detail(e)} className="ev-mcard-go" aria-label="Xem chi tiết">
                    <SvgIcon name="chevron-right-18" size={18} />
                  </Link>
                </div>
                <Link href={detail(e)} className="ev-mcard-title">
                  {e.title}
                </Link>
                {/* Đã diễn ra: Figma bỏ dòng thời gian, thay bằng số tham dự + trạng thái bài tổng hợp. */}
                {!finished && (
                  <p className="ev-mcard-meta">
                    <SvgIcon name="clock-14" size={14} /> {e.timeText ?? `Cập nhật ${e.updatedAt}`}
                  </p>
                )}
                {ongoing && e.checkedIn !== undefined ? (
                  <p className="ev-mcard-meta is-success">
                    <SvgIcon name="scan-14" size={14} /> Đã check-in {e.checkedIn}/{e.registered} DN
                  </p>
                ) : (
                  e.status === 'published' && (
                    <p className="ev-mcard-meta is-success">
                      <SvgIcon name="users-14" size={14} /> Đăng ký {e.registeredPeople ?? e.registered}/{e.capacity}
                    </p>
                  )
                )}
                {finished && e.checkedIn !== undefined && (
                  <p className="ev-mcard-meta is-success">
                    <SvgIcon name="users-14" size={14} /> Đã tham gia {e.checkedIn}/{e.registered} DN
                  </p>
                )}
                {finished && (
                  <p className="ev-mcard-meta is-primary">
                    <SvgIcon name="file-14" size={14} /> Bài tổng hợp: {SUMMARY_META[e.summary].label}
                  </p>
                )}
                <div className="ev-mcard-actions">
                  {/* Đang diễn ra: việc chính là theo dõi check-in, không còn nhắc lịch. */}
                  {ongoing && (
                    <AppButton variant="primary-outline" block leadingIcon={<SvgIcon name="users" />} label="Xem người tham dự" href={`${detail(e)}?tab=attendees`} />
                  )}
                  {e.status === 'published' && !ongoing && (
                    <>
                      <AppButton
                        variant="primary-outline"
                        leadingIcon={<SvgIcon name="mail" />}
                        label="Nhắc lịch"
                        onClick={() => message.success('Đã gửi email nhắc lịch cho doanh nghiệp đăng ký')}
                      />
                      <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="more-16" />} label="Thao tác" onClick={() => setSheetEvent(e)} />
                    </>
                  )}
                  {finished && e.summary === 'approved' && (
                    <AppButton variant="success" block leadingIcon={<SvgIcon name="globe" />} label="Đăng bài" href={`${detail(e)}?tab=summary`} />
                  )}
                  {finished && e.summary === 'none' && (
                    <AppButton variant="primary-outline" block leadingIcon={<SvgIcon name="users" />} label="Xem người tham dự" href={`${detail(e)}?tab=attendees`} />
                  )}
                  {(e.status === 'draft' || e.status === 'rejected') && (
                    <>
                      <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="edit" />} label="Sửa" href={`${detail(e)}/sua`} />
                      <AppButton leadingIcon={<SvgIcon name="send" />} label="Gửi duyệt" onClick={() => setTarget({ kind: 'submit', event: e })} />
                    </>
                  )}
                  {e.status === 'approved' && (
                    <AppButton variant="success" block leadingIcon={<SvgIcon name="globe" />} label="Đăng tải" onClick={() => setTarget({ kind: 'publish', event: e })} />
                  )}
                </div>
              </li>
            )
          })}
          {!pageItems.length && <li className="ev-empty">Không có sự kiện phù hợp</li>}
        </ul>

        <div className="ev-table-foot">
          <span>
            Hiển thị {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} /{' '}
            {filtered.length} sự kiện
          </span>
          <AppPagination
            total={filtered.length}
            pageIndex={page}
            pageSize={PAGE_SIZE}
            showTotal={false}
            showJump={false}
            itemRender={evPagerItem}
            onChange={(p) => setPage(p)}
          />
        </div>
      </SectionCard>

      <EventActionDialogs target={target} onClose={() => setTarget(null)} onDone={onDone} />

      {/* Bottom sheet "Thao tác" của thẻ sự kiện trên điện thoại (Figma mobile): dùng chung khung SHEET của EventDialog. */}
      <Drawer {...SHEET} open={!!sheetEvent} onClose={() => setSheetEvent(null)} title="Thao tác">
        {sheetEvent && (
          <>
            <div className="ev-brief">
              <span className="ev-mcard-tags">
                <EvTag {...STATUS_META[sheetEvent.status]} />
                {sheetEvent.phase && <EvTag {...PHASE_META[sheetEvent.phase]} />}
              </span>
              <strong>{sheetEvent.title}</strong>
            </div>
            <ul className="ev-sheet-menu">
              <li>
                <button type="button" onClick={() => message.info('Mã QR điểm check-in sẽ tải về khi có API')}>
                  <SvgIcon name="qr-20" size={20} /> Tải mã QR điểm check-in <SvgIcon name="chevron-right-18" size={18} />
                </button>
              </li>
              <li>
                <Link href={`${detail(sheetEvent)}?tab=attendees`}>
                  <SvgIcon name="users-20" size={20} /> Doanh nghiệp đăng ký ({sheetEvent.registeredPeople ?? sheetEvent.registered}){' '}
                  <SvgIcon name="chevron-right-18" size={18} />
                </Link>
              </li>
            </ul>
          </>
        )}
      </Drawer>
    </EventShell>
  )
}
