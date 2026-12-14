'use client'

/**
 * Màn "Quản lý sự kiện" (route /quan-ly-su-kien, Figma "SK – Quản lý sự kiện (danh sách) - [BTV]").
 * - Ô thống kê theo trạng thái (bấm để lọc), khối Tìm kiếm, bảng sự kiện + phân trang, hộp thoại thao tác.
 * - Điện thoại (≤ 860px, Figma mobile): ô thống kê thành hàng chip cuộn ngang, bảng thành thẻ; bảng và thẻ
 *   render cùng dữ liệu, CSS chọn cái hiện (không rẽ nhánh lúc render, tránh lệch hydrate).
 * - Bộ lọc chỉ áp khi bấm "Tìm kiếm" (giống Figma có nút riêng); ô thống kê lọc ngay.
 * ponytail: dữ liệu mẫu trong state, thao tác chỉ đổi state; nối API thì thay getEvents + onDone.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileExcelOutlined,
  FilterOutlined,
  GlobalOutlined,
  MailOutlined,
  MoreOutlined,
  PlusOutlined,
  PrinterOutlined,
  QrcodeOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
  TeamOutlined,
  UndoOutlined,
} from '@ant-design/icons'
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
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EVENTS_PATH, EventShell } from '@/features/events/EventShell'
import { EvTag } from '@/features/events/parts'
import { EventActionDialogs, type EventActionTarget } from '@/features/events/EventActions'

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

/** Xuất CSV (Excel mở được, có BOM để giữ tiếng Việt). ponytail: CSV thay .xlsx, đổi khi có API kết xuất. */
function exportCsv(list: EventItem[]) {
  const rows = [
    ['Sự kiện', 'Ban tổ chức', 'Thời gian diễn ra', 'Đăng ký', 'Trạng thái', 'Bài tổng hợp'],
    ...list.map((e) => [
      e.title,
      e.organizer,
      e.timeText ?? '',
      e.capacity ? `${e.registeredPeople ?? e.registered}/${e.capacity}` : '',
      STATUS_META[e.status].label,
      e.status === 'finished' ? SUMMARY_META[e.summary].label : '',
    ]),
  ]
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'danh-sach-su-kien.csv' })
  a.click()
  URL.revokeObjectURL(url)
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
    const view = icon('Xem chi tiết', <EyeOutlined />, undefined, detail(e))
    switch (e.status) {
      case 'draft':
      case 'rejected':
        return [
          view,
          icon('Sửa', <EditOutlined />, undefined, `${detail(e)}/sua`),
          icon('Gửi duyệt', <SendOutlined />, () => setTarget({ kind: 'submit', event: e })),
          icon('Xoá', <DeleteOutlined />, () => setTarget({ kind: 'delete', event: e }), undefined, 'is-danger'),
        ]
      case 'approved':
        return [view, icon('Đăng tải', <GlobalOutlined />, () => setTarget({ kind: 'publish', event: e }), undefined, 'is-success')]
      case 'finished':
        if (e.summary === 'none')
          return [
            icon('Doanh nghiệp tham dự', <TeamOutlined />, undefined, `${detail(e)}?tab=attendees`),
            <AppButton key="new" size="sm" leadingIcon={<PlusOutlined />} label="Tạo bài tổng hợp" href={`${detail(e)}/tong-hop`} />,
          ]
        if (e.summary === 'approved')
          return [
            view,
            <AppButton key="post" size="sm" variant="success" leadingIcon={<GlobalOutlined />} label="Đăng bài" href={`${detail(e)}?tab=summary`} />,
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
    { title: 'Thời gian diễn ra', key: 'time', width: 170, render: (_, e) => e.timeText ?? '—' },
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
      crumbs={[{ name: 'Quản lý sự kiện' }]}
      backHref="/"
      // Điện thoại chỉ giữ "Thêm mới" (Figma mobile: nút rộng dưới ô tìm); In / Excel không hợp với màn nhỏ.
      actions={
        <>
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<PrinterOutlined />} label="In danh sách" onClick={() => window.print()} />
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<FileExcelOutlined />} label="Kết xuất Excel" onClick={() => exportCsv(filtered)} />
          <AppButton leadingIcon={<PlusOutlined />} label="Thêm mới sự kiện" href={`${EVENTS_PATH}/them-moi`} />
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

      <SectionCard title="Tìm kiếm" className="ev-card ev-search-card">
        <form
          className={`ev-search${showFilters ? ' is-open' : ''}`}
          onSubmit={(e) => {
            e.preventDefault()
            search()
          }}
        >
          <AppInput
            label="Từ khoá"
            type="search"
            leadingIcon={<SearchOutlined />}
            placeholder="Tên sự kiện, ban tổ chức…"
            value={draft.keyword}
            onChange={(v) => setField('keyword', v)}
          />
          <AppButton
            className="ev-filter-toggle"
            variant="primary-outline"
            aria-label="Bộ lọc"
            aria-expanded={showFilters}
            leadingIcon={<FilterOutlined />}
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
            <AppButton variant="primary-outline" leadingIcon={<UndoOutlined />} label="Đặt lại" onClick={reset} />
            <AppButton type="submit" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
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
            rowClassName={(e) => (e.status === 'finished' && e.summary === 'none' ? 'is-highlight' : '')}
            locale={{ emptyText: 'Không có sự kiện phù hợp' }}
          />
        </div>

        <ul className="ev-cards">
          {pageItems.map((e) => (
            <li key={e.id} className="ev-mcard">
              <div className="ev-mcard-tags">
                <EvTag {...STATUS_META[e.status]} />
                {e.phase && e.status === 'published' && <EvTag {...PHASE_META[e.phase]} />}
                <Link href={detail(e)} className="ev-mcard-go" aria-label="Xem chi tiết">
                  <RightOutlined />
                </Link>
              </div>
              <Link href={detail(e)} className="ev-mcard-title">
                {e.title}
              </Link>
              <p className="ev-mcard-meta">
                <CalendarOutlined /> {e.timeText ?? `Cập nhật ${e.updatedAt}`}
              </p>
              {e.status === 'published' && (
                <p className="ev-mcard-meta">
                  <TeamOutlined /> Đăng ký {e.registeredPeople ?? e.registered}/{e.capacity}
                </p>
              )}
              {e.status === 'finished' && e.checkedIn !== undefined && (
                <p className="ev-mcard-meta">
                  <TeamOutlined /> Đã tham gia {e.checkedIn}/{e.registered} DN
                </p>
              )}
              <div className="ev-mcard-actions">
                {e.status === 'published' && (
                  <>
                    <AppButton
                      variant="primary-outline"
                      leadingIcon={<MailOutlined />}
                      label="Nhắc lịch"
                      onClick={() => message.success('Đã gửi email nhắc lịch cho doanh nghiệp đăng ký')}
                    />
                    <AppButton variant="primary-outline" leadingIcon={<MoreOutlined />} label="Thao tác" onClick={() => setSheetEvent(e)} />
                  </>
                )}
                {e.status === 'finished' && e.summary === 'approved' && (
                  <AppButton variant="success" block leadingIcon={<GlobalOutlined />} label="Đăng bài" href={`${detail(e)}?tab=summary`} />
                )}
                {e.status === 'finished' && e.summary === 'none' && (
                  <AppButton variant="primary-outline" block leadingIcon={<TeamOutlined />} label="Xem người tham dự" href={`${detail(e)}?tab=attendees`} />
                )}
                {(e.status === 'draft' || e.status === 'rejected') && (
                  <>
                    <AppButton variant="primary-outline" leadingIcon={<EditOutlined />} label="Sửa" href={`${detail(e)}/sua`} />
                    <AppButton leadingIcon={<SendOutlined />} label="Gửi duyệt" onClick={() => setTarget({ kind: 'submit', event: e })} />
                  </>
                )}
                {e.status === 'approved' && (
                  <AppButton variant="success" block leadingIcon={<GlobalOutlined />} label="Đăng tải" onClick={() => setTarget({ kind: 'publish', event: e })} />
                )}
              </div>
            </li>
          ))}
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
            onChange={(p) => setPage(p)}
          />
        </div>
      </SectionCard>

      <EventActionDialogs target={target} onClose={() => setTarget(null)} onDone={onDone} />

      {/* Bottom sheet "Thao tác" của thẻ sự kiện trên điện thoại (Figma mobile). */}
      <Drawer
        open={!!sheetEvent}
        onClose={() => setSheetEvent(null)}
        placement="bottom"
        size="auto"
        title="Thao tác"
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden' },
          body: { padding: '4px 16px calc(16px + env(safe-area-inset-bottom))' },
        }}
      >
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
                  <QrcodeOutlined /> Tải mã QR điểm check-in <RightOutlined />
                </button>
              </li>
              <li>
                <Link href={`${detail(sheetEvent)}?tab=attendees`}>
                  <TeamOutlined /> Doanh nghiệp đăng ký ({sheetEvent.registeredPeople ?? sheetEvent.registered}) <RightOutlined />
                </Link>
              </li>
            </ul>
          </>
        )}
      </Drawer>
    </EventShell>
  )
}
