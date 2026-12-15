'use client'

/**
 * Phần tương tác của trang /su-kien (Figma "Sự kiện doanh nghiệp" 580:3100 web, 580:3325 mobile):
 * thanh lọc (từ khoá, thời gian, địa điểm, hình thức), tab trạng thái, mỗi trạng thái một SectionCard
 * có dòng "Hiển thị x đến y", sắp xếp, lưới thẻ 2 cột (điện thoại 1 cột) và phân trang 4 thẻ/trang.
 * Lọc/sắp xếp/phân trang làm phía client trên dữ liệu trang truyền vào (core/services/events.ts);
 * khi có API phân trang phía server thì đổi phần lọc ở đây thành gọi api.getList.
 * Tab đang chọn ghi vào ?trang-thai= (history.replaceState) để chia sẻ được link mà không tải lại trang.
 */

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CalendarOutlined, ClockCircleOutlined, EnvironmentOutlined, SearchOutlined } from '@ant-design/icons'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { normalizeText } from '@/core/utils/helpers/slugify'
import {
  EVENT_MODE_LABELS,
  EVENT_STATUSES,
  dateKey,
  type EventItem,
  type EventMode,
  type EventStatus,
} from '@/core/services/public-events'

export type EventTab = 'tat-ca' | EventStatus

const PAGE_SIZE = 4

type Filters = { keyword: string; date: string; location: string | null; mode: EventMode | null }
const EMPTY_FILTERS: Filters = { keyword: '', date: '', location: null, mode: null }

type SortKey = 'moi-nhat' | 'cu-nhat' | 'ten'
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'moi-nhat', label: 'Mới nhất' },
  { value: 'cu-nhat', label: 'Cũ nhất' },
  { value: 'ten', label: 'Tên A–Z' },
]

const MODE_OPTIONS = (Object.keys(EVENT_MODE_LABELS) as EventMode[]).map((m) => ({
  value: m,
  label: EVENT_MODE_LABELS[m],
}))


function sortEvents(list: EventItem[], sort: SortKey) {
  const copy = [...list]
  if (sort === 'ten') return copy.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  const dir = sort === 'moi-nhat' ? -1 : 1
  return copy.sort((a, b) => dir * dateKey(a.date).localeCompare(dateKey(b.date)))
}

/**
 * @param events     Toàn bộ sự kiện (mọi trạng thái).
 * @param initialTab Tab mở sẵn, lấy từ ?trang-thai= ở page (link "Xem tất cả" trỏ về đây).
 */
export function EventList({ events, initialTab }: { events: EventItem[]; initialTab: EventTab }) {
  const [tab, setTab] = useState<EventTab>(initialTab)
  // Giá trị đang gõ (draft) tách khỏi bộ lọc đang áp dụng: Figma lọc khi bấm "Tìm kiếm", không lọc theo từng phím.
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS)
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)

  const locationOptions = useMemo(
    () => [...new Set(events.map((e) => e.location))].map((l) => ({ value: l, label: l })),
    [events],
  )

  const filtered = useMemo(() => {
    const kw = normalizeText(filters.keyword.trim())
    return events.filter(
      (e) =>
        (!kw || normalizeText(`${e.title} ${e.summary}`).includes(kw)) &&
        (!filters.date || e.date === filters.date) &&
        (!filters.location || e.location === filters.location) &&
        (!filters.mode || e.mode === filters.mode),
    )
  }, [events, filters])

  const changeTab = (next: EventTab) => {
    setTab(next)
    const url = next === 'tat-ca' ? window.location.pathname : `?trang-thai=${next}`
    window.history.replaceState(null, '', url)
  }

  const sections = tab === 'tat-ca' ? EVENT_STATUSES : EVENT_STATUSES.filter((s) => s.value === tab)
  // Đổi bộ lọc thì các khối về trang 1: trang đang xem có thể vượt quá số trang mới (remount qua key).
  const filterKey = JSON.stringify(filters)

  return (
    <div className="event-page">
      <form
        className="event-filter"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          setFilters(draft)
        }}
      >
        <AppInput
          className="event-filter-keyword"
          aria-label="Từ khoá"
          placeholder="Tìm kiếm sự kiện theo từ khoá..."
          value={draft.keyword}
          onChange={(keyword) => setDraft((d) => ({ ...d, keyword }))}
          clearable
        />
        <AppInputDate
          placeholder="Thời gian"
          value={draft.date}
          onChange={(date) => setDraft((d) => ({ ...d, date }))}
        />
        <AppSelect<string>
          aria-label="Địa điểm"
          placeholder="Địa điểm"
          options={locationOptions}
          value={draft.location}
          onChange={(v) => setDraft((d) => ({ ...d, location: (v as string | null) ?? null }))}
          allowClear
        />
        <AppSelect<EventMode>
          aria-label="Hình thức"
          placeholder="Hình thức"
          options={MODE_OPTIONS}
          value={draft.mode}
          onChange={(v) => setDraft((d) => ({ ...d, mode: (v as EventMode | null) ?? null }))}
          allowClear
        />
        <AppButton type="submit" variant="danger" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
      </form>

      <div className="event-tabs" role="tablist" aria-label="Trạng thái sự kiện">
        {[{ value: 'tat-ca' as const, label: 'Tất cả sự kiện' }, ...EVENT_STATUSES].map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            className={`event-tab${tab === t.value ? ' is-active' : ''}`}
            onClick={() => changeTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {sections.map((s) => (
        <EventSection
          key={`${s.value}-${filterKey}`}
          title={s.title}
          // Chỉ hiện "Xem tất cả" ở tab Tất cả: đang ở tab riêng thì khối đã là danh sách đầy đủ.
          moreHref={tab === 'tat-ca' ? `/su-kien?trang-thai=${s.value}` : undefined}
          items={filtered.filter((e) => e.status === s.value)}
        />
      ))}
    </div>
  )
}

function EventSection({ title, moreHref, items }: { title: string; moreHref?: string; items: EventItem[] }) {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<SortKey>('moi-nhat')
  const sorted = useMemo(() => sortEvents(items, sort), [items, sort])
  const total = sorted.length
  const start = (page - 1) * PAGE_SIZE
  const pageItems = sorted.slice(start, start + PAGE_SIZE)

  return (
    <SectionCard title={title} moreHref={moreHref} className="event-section" bodyClassName="event-section-body">
      <div className="event-toolbar">
        <p className="event-count">
          {total
            ? `Hiển thị ${start + 1} đến ${start + pageItems.length} trong tổng số ${total} sự kiện`
            : 'Không có sự kiện phù hợp'}
        </p>
        <label className="event-sort">
          <span>Sắp xếp:</span>
          <AppSelect<SortKey>
            aria-label="Sắp xếp"
            size="sm"
            allowClear={false}
            options={SORT_OPTIONS}
            value={sort}
            onChange={(v) => {
              setSort(v as SortKey)
              setPage(1)
            }}
          />
        </label>
      </div>

      {total > 0 && (
        <ul className="event-grid">
          {pageItems.map((e) => (
            <li key={e.slug}>
              <EventCard event={e} />
            </li>
          ))}
        </ul>
      )}

      <div className="event-footer">
        <span>Tổng cộng: {total} sự kiện</span>
        {total > PAGE_SIZE && (
          <AppPagination
            total={total}
            pageIndex={page}
            pageSize={PAGE_SIZE}
            showTotal={false}
            showJump={false}
            onChange={(p) => setPage(p)}
          />
        )}
      </div>
    </SectionCard>
  )
}

function EventCard({ event: e }: { event: EventItem }) {
  const href = `/su-kien/${e.slug}`
  return (
    <article className="event-card">
      <Link href={href} className="event-thumb" tabIndex={-1} aria-hidden="true">
        {e.image ? (
          <Image src={e.image} alt={e.title} fill sizes="(max-width: 860px) 40vw, 160px" />
        ) : (
          // Ô vuông giữ chỗ ảnh ở góc dưới trái: chỉ Figma mobile 580:3325 có (CSS ẩn trên máy tính).
          <span className="event-thumb-icon" />
        )}
      </Link>
      <div className="event-body">
        <h3 className="event-title">
          <Link href={href}>{e.title}</Link>
        </h3>
        <p className="event-meta">
          <span>
            <CalendarOutlined /> {e.date}
          </span>
          <span>
            <ClockCircleOutlined /> {e.time}
          </span>
          <span>
            <EnvironmentOutlined /> {e.location}
          </span>
        </p>
        <p className="event-summary">{e.summary}</p>
        <div className="event-card-foot">
          <span className="event-mode">{EVENT_MODE_LABELS[e.mode]}</span>
          <Link href={href} className="event-more">
            Xem chi tiết →
          </Link>
        </div>
      </div>
    </article>
  )
}
