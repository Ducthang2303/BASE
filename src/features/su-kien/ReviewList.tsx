'use client'

/**
 * Màn "Phê duyệt sự kiện" của Kiểm duyệt nội dung (route /phe-duyet-su-kien,
 * Figma "Sự kiện · Kiểm duyệt nội dung"): 2 hàng chờ là sự kiện chờ phê duyệt và bài tổng hợp chờ duyệt.
 * - Máy tính: 4 ô thống kê (2 ô đầu bấm để chuyển tab), tab gạch chân, khối Tìm kiếm, bảng + phân trang.
 * - Điện thoại (≤ 860px): bỏ ô thống kê, tab thành Segmented, bảng thành thẻ có nút "Xem xét" rộng.
 *   Cả hai bản render cùng lúc, CSS chọn bản hiện (không rẽ nhánh lúc render, tránh lệch hydrate).
 * - Tab đang xem giữ trên URL (?tab=summaries) để từ màn xem xét quay lại đúng tab.
 * ponytail: dữ liệu mẫu (getEvents); nối API thì thay nguồn dữ liệu, giữ nguyên màn hình.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getEvents, isEventReview, isSummaryReview } from '@/core/services/events'
import type { EventItem } from '@/core/types/event'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { Segmented, Table, Tabs, type TableColumnsType } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EventShell, REVIEW_PATH } from '@/features/su-kien/EventShell'
import { downloadCsv, evPagerItem, EvTag } from '@/features/su-kien/parts'

const PAGE_SIZE = 8

export type ReviewTab = 'events' | 'summaries'

type Filters = { keyword: string; kind: 'new' | 'resubmit' | null; sender: string | null; range: string }
const EMPTY: Filters = { keyword: '', kind: null, sender: null, range: '' }

// "dd/mm/yyyy[ hh:mm]" → yyyymmdd để so khoảng ngày (dữ liệu mẫu để ngày dạng hiển thị).
const dateNum = (s: string) => Number(s.trim().slice(0, 10).split('/').reverse().join(''))

/** Thẻ loại yêu cầu: lần đầu gửi hay gửi lại sau khi bị từ chối (Figma "Đăng sự kiện mới" / "Gửi lại sau từ chối"). */
export function requestTag(e: EventItem, tab: ReviewTab) {
  if (e.review?.resubmit) return <EvTag tone="warning" label="Gửi lại sau từ chối" dot={false} />
  return <EvTag tone="primary" label={tab === 'events' ? 'Đăng sự kiện mới' : 'Bài tổng hợp mới'} dot={false} />
}

export function ReviewList({ initialTab = 'events' }: { initialTab?: ReviewTab }) {
  const router = useRouter()
  const touch = useIsTouch()
  const [events] = useState(getEvents)
  const [tab, setTab] = useState<ReviewTab>(initialTab)
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  const queues = useMemo(
    () => ({ events: events.filter(isEventReview), summaries: events.filter(isSummaryReview) }),
    [events],
  )
  const senders = [...new Set([...queues.events, ...queues.summaries].map((e) => e.review!.by))]
  // ponytail: "Đã phê duyệt / Đã từ chối" đếm từ trạng thái hiện tại của dữ liệu mẫu, có API thì lấy số thống kê thật.
  const approvedCount =
    events.filter((e) => ['approved', 'published', 'finished'].includes(e.status)).length +
    events.filter((e) => e.summary === 'approved' || e.summary === 'published').length
  const rejectedCount = events.filter((e) => e.status === 'rejected').length

  const filtered = useMemo(() => {
    const kw = normalizeText(filters.keyword.trim())
    const [from, to] = filters.range ? filters.range.split(' - ').map(dateNum) : []
    return queues[tab].filter((e) => {
      const r = e.review!
      const text = `${e.title} ${e.summaryPost?.title ?? ''} ${r.by}`
      return (
        (!kw || normalizeText(text).includes(kw)) &&
        (!filters.kind || (filters.kind === 'resubmit') === !!r.resubmit) &&
        (!filters.sender || r.by === filters.sender) &&
        (!from || (dateNum(r.at) >= from && dateNum(r.at) <= to))
      )
    })
  }, [queues, tab, filters])
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const setField = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const reset = () => {
    setDraft(EMPTY)
    setFilters(EMPTY)
    setPage(1)
  }

  const changeTab = (t: ReviewTab) => {
    setTab(t)
    // Hai hàng chờ có loại yêu cầu khác nhau: đổi tab thì bỏ lọc, về trang 1.
    reset()
    // Giữ tab trên URL để nút "Quay lại danh sách" ở màn xem xét mở đúng tab; không thêm lịch sử trình duyệt.
    router.replace(t === 'events' ? REVIEW_PATH : `?tab=${t}`, { scroll: false })
  }

  const isEvents = tab === 'events'
  const href = (e: EventItem) => `${REVIEW_PATH}/${e.id}${isEvents ? '' : '/tong-hop'}`
  const titleOf = (e: EventItem) => (isEvents ? e.title : e.summaryPost!.title)
  const subOf = (e: EventItem) => (isEvents ? e.timeText : `Sự kiện: ${e.title} · ${e.startDate ?? ''}`)
  const unit = isEvents ? 'yêu cầu' : 'bài tổng hợp'

  const columns: TableColumnsType<EventItem> = [
    // Độ rộng cột theo Figma: STT 56, Người gửi 140, Ngày gửi 140.
    { title: 'STT', key: 'no', width: 56, align: 'center', render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1 },
    {
      title: isEvents ? 'Sự kiện' : 'Bài tổng hợp',
      key: 'title',
      render: (_, e) => (
        <div className="ev-cell-title">
          <Link href={href(e)}>{titleOf(e)}</Link>
          <span>{subOf(e)}</span>
        </div>
      ),
    },
    { title: 'Người gửi', key: 'by', width: 140, render: (_, e) => e.review!.by },
    { title: 'Ngày gửi', key: 'at', width: 140, render: (_, e) => e.review!.at },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 130,
      align: 'center',
      render: (_, e) => <AppButton size="sm" leadingIcon={<SvgIcon name="eye" />} label="Xem xét" href={href(e)} />,
    },
  ]

  const tabLabel = (t: ReviewTab, long: boolean) =>
    `${t === 'events' ? (long ? 'Sự kiện chờ phê duyệt' : 'Sự kiện') : long ? 'Bài tổng hợp chờ duyệt' : 'Tổng hợp'} (${queues[t].length})`

  return (
    <EventShell
      title="Phê duyệt sự kiện"
      crumbs={[{ name: 'Phê duyệt sự kiện' }]}
      backHref="/"
      actions={
        <>
          <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="print" />} label="In danh sách" onClick={() => window.print()} />
          <AppButton
            className="ev-desktop-only"
            variant="primary-outline"
            leadingIcon={<SvgIcon name="xls" />}
            label="Kết xuất Excel"
            onClick={() =>
              downloadCsv(isEvents ? 'su-kien-cho-phe-duyet.csv' : 'bai-tong-hop-cho-duyet.csv', [
                [isEvents ? 'Sự kiện' : 'Bài tổng hợp', isEvents ? 'Thời gian' : 'Sự kiện', 'Người gửi', 'Ngày gửi', 'Hạn xử lý'],
                ...filtered.map((e) => [titleOf(e), subOf(e) ?? '', e.review!.by, e.review!.at, e.review!.due]),
              ])
            }
          />
        </>
      }
    >
      {/* Ô thống kê chỉ có trên máy tính (Figma mobile chỉ có Segmented); 2 ô đầu là lối tắt chuyển tab. */}
      <div className="ev-stats is-4 ev-desktop-only">
        {(['events', 'summaries'] as const).map((t) => (
          <button
            key={t}
            type="button"
            // Figma không tô ô đang chọn (tab bên dưới đã cho biết hàng chờ đang xem), chỉ giữ aria-pressed.
            className="ev-stat ev-stat--warning"
            aria-pressed={tab === t}
            onClick={() => changeTab(t)}
          >
            <strong>{queues[t].length}</strong>
            <span>{t === 'events' ? 'Sự kiện chờ phê duyệt' : 'Bài tổng hợp chờ duyệt'}</span>
          </button>
        ))}
        <div className="ev-stat ev-stat--success is-static">
          <strong>{approvedCount}</strong>
          <span>Đã phê duyệt</span>
        </div>
        <div className="ev-stat ev-stat--danger is-static">
          <strong>{rejectedCount}</strong>
          <span>Đã từ chối</span>
        </div>
      </div>

      <Tabs
        className="ev-tabs ev-desktop-only"
        activeKey={tab}
        onChange={(k) => changeTab(k as ReviewTab)}
        items={(['events', 'summaries'] as const).map((t) => ({ key: t, label: tabLabel(t, true) }))}
      />
      <div className="ev-seg ev-mobile-only">
        <Segmented
          block
          value={tab}
          onChange={(v) => changeTab(v as ReviewTab)}
          options={(['events', 'summaries'] as const).map((t) => ({ value: t, label: tabLabel(t, false) }))}
        />
      </div>

      <SectionCard title="Tìm kiếm" className="ev-card ev-search-card">
        <form
          className={`ev-search${showFilters ? ' is-open' : ''}`}
          style={{ '--cols': 4 } as React.CSSProperties}
          onSubmit={(e) => {
            e.preventDefault()
            setFilters(draft)
            setPage(1)
          }}
        >
          <AppInput
            clearable
            label="Từ khoá"
            type="search"
            leadingIcon={<SvgIcon name="search" />}
            placeholder={isEvents ? 'Tên sự kiện, người gửi…' : 'Tiêu đề bài, tên sự kiện, người gửi…'}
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
            label="Loại yêu cầu"
            placeholder="Tất cả"
            options={[
              { value: 'new', label: isEvents ? 'Đăng sự kiện mới' : 'Bài tổng hợp mới' },
              { value: 'resubmit', label: 'Gửi lại sau từ chối' },
            ]}
            value={draft.kind}
            onChange={(v) => setField('kind', v as Filters['kind'])}
          />
          <AppSelect
            label="Người gửi"
            placeholder="Tất cả biên tập viên"
            options={senders.map((s) => ({ value: s, label: s }))}
            value={draft.sender}
            onChange={(v) => setField('sender', v as string | null)}
          />
          <AppInputDate label="Ngày gửi" type="daterangepicker" value={draft.range} onChange={(v) => setField('range', v)} />
          <div className="ev-search-buttons">
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="undo" />} label="Đặt lại" onClick={reset} />
            <AppButton type="submit" leadingIcon={<SvgIcon name="search" />} label="Tìm kiếm" />
          </div>
        </form>
      </SectionCard>

      <SectionCard title={isEvents ? 'Danh sách sự kiện chờ phê duyệt' : 'Danh sách bài tổng hợp chờ duyệt'} className="ev-card ev-list-card">
        <div className="ev-table">
          <Table<EventItem>
            rowKey="id"
            columns={columns}
            dataSource={pageItems}
            pagination={false}
            // Cảm ứng: tắt hiệu ứng rê chuột, iOS nuốt lần chạm đầu nếu hàng đổi khi "hover" (docs/mobile-app.md).
            rowHoverable={!touch}
            rowClassName={(_, i) => (i % 2 ? 'is-alt' : '')}
            locale={{ emptyText: `Không có ${unit} chờ xử lý` }}
          />
        </div>

        <ul className="ev-cards">
          {pageItems.map((e) => (
            <li key={e.id} className="ev-mcard">
              <div className="ev-mcard-tags">
                <EvTag tone="warning" label={isEvents ? 'Chờ phê duyệt' : 'Chờ duyệt'} />
                {requestTag(e, tab)}
              </div>
              <Link href={href(e)} className="ev-mcard-title">
                {titleOf(e)}
              </Link>
              {!isEvents && (
                <p className="ev-mcard-meta">
                  <SvgIcon name="user-14" size={14} /> {subOf(e)}
                </p>
              )}
              <p className="ev-mcard-meta">
                <SvgIcon name="user-14" size={14} /> {e.review!.by} · {e.review!.at}
              </p>
              <p className={`ev-mcard-meta${e.review!.overdue ? ' is-danger' : ''}`}>
                <SvgIcon name="clock-14" size={14} /> {e.review!.overdue ? `Quá hạn ${e.review!.overdue} ngày` : `Hạn ${e.review!.due}`}
              </p>
              <div className="ev-mcard-actions">
                <AppButton block leadingIcon={<SvgIcon name="eye" />} label="Xem xét" href={href(e)} />
              </div>
            </li>
          ))}
          {!pageItems.length && <li className="ev-empty">Không có {unit} chờ xử lý</li>}
        </ul>

        <div className="ev-table-foot">
          <span>
            Hiển thị {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} {unit}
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
    </EventShell>
  )
}
