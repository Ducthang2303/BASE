'use client'

/**
 * Danh sách sự kiện cho Người dùng DNNVV (/su-kien/danh-sach, Figma 767:3246):
 * cột trái "Bộ lọc" (từ khoá, trạng thái kèm số lượng, hình thức, lĩnh vực, ban tổ chức, khoảng ngày; Đặt lại / Áp dụng),
 * cột phải tab Tất cả / Sự kiện của tôi, sắp xếp, thẻ sự kiện (nổi bật: nền gradient), phân trang.
 * Nút trên thẻ theo tình trạng: đăng ký được → "Đăng ký tham dự"; đã đăng ký → nhãn + "Xem mã QR";
 * có bài tổng hợp → "Kết quả sự kiện" (/su-kien/tong-hop/[slug]); luôn có "Xem chi tiết".
 * Điện thoại (≤ 860px, Figma 767:4513 + bộ lọc 767:4673): ẩn cột bộ lọc; trên cùng ô chọn Tất cả / Của tôi, ô tìm kiếm
 * + nút phễu mở sheet "Lọc sự kiện" (chip trạng thái, hình thức, lĩnh vực, ban tổ chức, ngày; "Xem N kết quả"),
 * dãy chip trạng thái cuộn ngang; thẻ gọn (bỏ tóm tắt, ban tổ chức, lượt xem), nút xếp ngang "Chi tiết" + nút chính.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  BankOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  FilterOutlined,
  RightOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { Checkbox, Drawer, Radio } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { useSwipeDownClose } from '@/shared/hooks/useSwipeDownClose'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { normalizeText } from '@/core/utils/helpers/slugify'
import {
  EVENT_MODE_LABELS,
  EVENT_ORGANIZERS,
  EVENT_STATUS_LABELS,
  EVENT_TOPICS,
  canRegister,
  dateKey,
  formatEventTime,
  type EventItem,
  type EventMode,
  type EventStatus,
} from '@/core/services/public-events'
import { DateBox, EventPill, EventStats, EventTags } from '@/features/su-kien/EventParts'
import { EventRegisterButton } from '@/features/su-kien/EventRegisterButton'
import { EventTabs } from '@/features/su-kien/EventTabs'
import { useRegistrations } from '@/features/su-kien/useRegistrations'
import { TicketIcon } from '@/features/su-kien/TicketIcon'

const PAGE_SIZE = 5

type Filters = {
  keyword: string
  status: EventStatus | 'all'
  modes: EventMode[]
  topic: string | null
  organizer: string | null
  from: string
  to: string
}
const EMPTY: Filters = { keyword: '', status: 'all', modes: [], topic: null, organizer: null, from: '', to: '' }

type SortKey = 'moi-nhat' | 'xem-nhieu' | 'ten'
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'moi-nhat', label: 'Mới nhất' },
  { value: 'xem-nhieu', label: 'Xem nhiều nhất' },
  { value: 'ten', label: 'Tên A–Z' },
]

const STATUS_RADIO: EventStatus[] = ['sap-dien-ra', 'dang-dien-ra', 'da-ket-thuc', 'tam-hoan']

function sortEvents(list: EventItem[], sort: SortKey) {
  const copy = [...list]
  if (sort === 'ten') return copy.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  if (sort === 'xem-nhieu') return copy.sort((a, b) => b.views - a.views)
  // "Mới nhất" = mới đăng nhất: giữ thứ tự dữ liệu (getEvents trả bài mới đăng trước), sự kiện nổi bật lên đầu.
  // Trang 1 khớp Figma 767:3246: nổi bật 18/12 → tập huấn 22/12 → dệt may (đang diễn ra) → thuế (đã diễn ra).
  return copy.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
}

function matches(e: EventItem, f: Filters) {
  const kw = normalizeText(f.keyword.trim())
  return (
    (!kw || normalizeText(`${e.title} ${e.organizer}`).includes(kw)) &&
    (f.status === 'all' || e.status === f.status) &&
    (!f.modes.length || f.modes.includes(e.mode)) &&
    (!f.topic || e.topic === f.topic) &&
    (!f.organizer || e.organizer === f.organizer) &&
    // Sự kiện nhiều ngày: giao với khoảng lọc là được.
    (!f.from || dateKey(e.endDate ?? e.date) >= dateKey(f.from)) &&
    (!f.to || dateKey(e.date) <= dateKey(f.to))
  )
}

export function DnEventList({ events, today }: { events: EventItem[]; today: string }) {
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState<SortKey>('moi-nhat')
  const [page, setPage] = useState(1)
  // Sheet "Lọc sự kiện" trên điện thoại.
  const [sheetOpen, setSheetOpen] = useState(false)
  useSwipeDownClose(sheetOpen, () => setSheetOpen(false), 'dn-sheet')

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: events.length }
    for (const e of events) c[e.status] = (c[e.status] ?? 0) + 1
    return c
  }, [events])

  const list = useMemo(() => sortEvents(events.filter((e) => matches(e, filters)), sort), [events, filters, sort])
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Áp dụng/đặt lại thì về trang 1: trang đang xem có thể vượt quá số trang mới.
  const apply = (f: Filters) => {
    setFilters(f)
    setPage(1)
    setSheetOpen(false)
  }
  // Ô tìm kiếm + chip trạng thái trên điện thoại lọc ngay (không qua nút Áp dụng); đồng bộ cả bản nháp của bộ lọc.
  const applyNow = (patch: Partial<Filters>) => {
    setDraft((d) => ({ ...d, ...patch }))
    apply({ ...filters, ...patch })
  }
  const draftCount = useMemo(() => events.filter((e) => matches(e, draft)).length, [events, draft])

  return (
    <div className="dn-layout is-list">
      <aside className="dn-side">
        <form
          className="dn-panel dn-filter is-static"
          onSubmit={(e) => {
            e.preventDefault()
            apply(draft)
          }}
        >
          <h2 className="dn-panel-title">Bộ lọc</h2>
          <AppInput
            clearable
            label="Từ khoá"
            leadingIcon={<SearchOutlined />}
            placeholder="Tên sự kiện, ban tổ chức..."
            value={draft.keyword}
            onChange={(keyword) => setDraft((d) => ({ ...d, keyword }))}
          />
          <fieldset className="dn-fieldset">
            <legend>Trạng thái</legend>
            <Radio.Group
              className="dn-radios"
              value={draft.status}
              onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
              options={[
                { value: 'all', label: `Tất cả (${counts.all})` },
                ...STATUS_RADIO.map((s) => ({ value: s, label: `${EVENT_STATUS_LABELS[s]} (${counts[s] ?? 0})` })),
              ]}
            />
          </fieldset>
          <fieldset className="dn-fieldset">
            <legend>Hình thức</legend>
            <Checkbox.Group
              className="dn-radios"
              value={draft.modes}
              onChange={(modes) => setDraft((d) => ({ ...d, modes: modes as EventMode[] }))}
              options={(Object.keys(EVENT_MODE_LABELS) as EventMode[]).map((m) => ({ value: m, label: EVENT_MODE_LABELS[m] }))}
            />
          </fieldset>
          <AppSelect<string>
            label="Lĩnh vực"
            placeholder="Tất cả lĩnh vực"
            options={EVENT_TOPICS.map((t) => ({ value: t, label: t }))}
            value={draft.topic}
            onChange={(v) => setDraft((d) => ({ ...d, topic: (v as string | null) ?? null }))}
          />
          <AppSelect<string>
            label="Ban tổ chức"
            placeholder="Tất cả đơn vị"
            options={EVENT_ORGANIZERS.map((o) => ({ value: o, label: o }))}
            value={draft.organizer}
            onChange={(v) => setDraft((d) => ({ ...d, organizer: (v as string | null) ?? null }))}
          />
          <fieldset className="dn-fieldset">
            <legend>Thời gian diễn ra</legend>
            <div className="dn-dates">
              <AppInputDate placeholder="Từ ngày" value={draft.from} onChange={(from) => setDraft((d) => ({ ...d, from }))} />
              <AppInputDate placeholder="Đến ngày" value={draft.to} onChange={(to) => setDraft((d) => ({ ...d, to }))} />
            </div>
          </fieldset>
          <div className="dn-filter-actions">
            <AppButton
              variant="primary-outline"
              label="Đặt lại"
              onClick={() => {
                setDraft(EMPTY)
                apply(EMPTY)
              }}
            />
            <AppButton type="submit" leadingIcon={<FilterOutlined />} label="Áp dụng" />
          </div>
        </form>
      </aside>

      <div className="dn-main">
        <EventTabs current="all" total={events.length} />
        {/* Chỉ điện thoại: tìm kiếm + nút mở sheet lọc, dãy chip trạng thái. */}
        <div className="dn-msearch">
          <AppInput
            clearable
            aria-label="Tìm sự kiện"
            leadingIcon={<SearchOutlined />}
            placeholder="Tìm tên sự kiện, ban tổ chức..."
            value={filters.keyword}
            onChange={(keyword) => applyNow({ keyword })}
          />
          <button
            type="button"
            className="dn-mfilter-btn"
            aria-label="Lọc sự kiện"
            onClick={() => {
              setDraft(filters)
              setSheetOpen(true)
            }}
          >
            <FilterOutlined />
          </button>
        </div>
        <div className="dn-chips is-scroll" role="group" aria-label="Trạng thái">
          {(['all', ...STATUS_RADIO] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`dn-chip${filters.status === s ? ' is-active' : ''}`}
              aria-pressed={filters.status === s}
              onClick={() => applyNow({ status: s })}
            >
              {s === 'all' ? 'Tất cả' : EVENT_STATUS_LABELS[s]} ({counts[s] ?? 0})
            </button>
          ))}
        </div>
        <label className="dn-sort">
          <span>Sắp xếp</span>
          {/* Bọc span để đặt bề rộng: AppSelect tự đặt width 100%. */}
          <span className="dn-sort-select">
            <AppSelect<SortKey>
              aria-label="Sắp xếp"
              options={SORT_OPTIONS}
              value={sort}
              allowClear={false}
              onChange={(v) => {
                setSort(v as SortKey)
                setPage(1)
              }}
            />
          </span>
        </label>

        {pageItems.length ? (
          <ul className="dn-list">
            {pageItems.map((e) => (
              <li key={e.slug}>
                <DnEventCard event={e} today={today} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="dn-empty">Không có sự kiện phù hợp với bộ lọc.</p>
        )}

        <Drawer
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          placement="bottom"
          size="auto"
          title="Lọc sự kiện"
          className="dn-sheet"
          styles={{
            wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '90vh' },
            body: { padding: '4px 20px', paddingBottom: 12 },
          }}
          footer={
            <div className="dn-sheet-actions">
              <AppButton
                variant="primary-outline"
                label="Đặt lại"
                onClick={() => setDraft({ ...EMPTY, keyword: draft.keyword })}
              />
              <AppButton label={`Xem ${draftCount} kết quả`} onClick={() => apply(draft)} />
            </div>
          }
        >
          <fieldset className="dn-fieldset">
            <legend>Trạng thái</legend>
            <div className="dn-chips">
              {(['all', ...STATUS_RADIO] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`dn-chip${draft.status === s ? ' is-active' : ''}`}
                  aria-pressed={draft.status === s}
                  onClick={() => setDraft((d) => ({ ...d, status: s }))}
                >
                  {s === 'all' ? 'Tất cả' : EVENT_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="dn-fieldset">
            <legend>Hình thức</legend>
            <div className="dn-chips">
              <button
                type="button"
                className={`dn-chip${draft.modes.length ? '' : ' is-active'}`}
                aria-pressed={!draft.modes.length}
                onClick={() => setDraft((d) => ({ ...d, modes: [] }))}
              >
                Tất cả
              </button>
              {(Object.keys(EVENT_MODE_LABELS) as EventMode[]).map((m) => {
                const on = draft.modes.includes(m)
                return (
                  <button
                    key={m}
                    type="button"
                    className={`dn-chip${on ? ' is-active' : ''}`}
                    aria-pressed={on}
                    onClick={() =>
                      setDraft((d) => ({ ...d, modes: on ? d.modes.filter((x) => x !== m) : [...d.modes, m] }))
                    }
                  >
                    {EVENT_MODE_LABELS[m]}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <AppSelect<string>
            label="Lĩnh vực"
            placeholder="Tất cả lĩnh vực"
            options={EVENT_TOPICS.map((t) => ({ value: t, label: t }))}
            value={draft.topic}
            onChange={(v) => setDraft((d) => ({ ...d, topic: (v as string | null) ?? null }))}
          />
          <AppSelect<string>
            label="Ban tổ chức"
            placeholder="Tất cả đơn vị"
            options={EVENT_ORGANIZERS.map((o) => ({ value: o, label: o }))}
            value={draft.organizer}
            onChange={(v) => setDraft((d) => ({ ...d, organizer: (v as string | null) ?? null }))}
          />
          <div className="dn-dates is-labeled">
            <AppInputDate
              label="Từ ngày"
              placeholder="dd/mm/yyyy"
              value={draft.from}
              onChange={(from) => setDraft((d) => ({ ...d, from }))}
            />
            <AppInputDate
              label="Đến ngày"
              placeholder="dd/mm/yyyy"
              value={draft.to}
              onChange={(to) => setDraft((d) => ({ ...d, to }))}
            />
          </div>
        </Drawer>

        <div className="dn-pager">
          <span>
            Trang {page}/{pageCount}
          </span>
          {list.length > PAGE_SIZE && (
            <AppPagination total={list.length} pageIndex={page} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={(p) => setPage(p)} />
          )}
        </div>
      </div>
    </div>
  )
}

function DnEventCard({ event: e, today }: { event: EventItem; today: string }) {
  const registered = useRegistrations().some((r) => r.slug === e.slug)
  const href = `/su-kien/${e.slug}`
  const open = canRegister(e, today)
  // Sự kiện đã diễn ra không còn nút vé/đăng ký: chỉ "Kết quả sự kiện" + "Xem chi tiết" (Figma).
  const ended = e.status === 'da-ket-thuc'
  // Có nút chính (Đăng ký / Xem mã QR) thì điện thoại xếp "Chi tiết" + nút chính trên một hàng (Figma mobile).
  const hasPrimary = !ended && (registered || open)
  // Dòng chỗ/hạn đăng ký trên điện thoại (Figma: "Còn 75/150 chỗ · Hạn 16/12/2026").
  const seatShort = open ? `Còn ${e.capacity - e.registered}/${e.capacity} chỗ · Hạn ${e.deadline}` : 'Đã hết hạn đăng ký'
  // Dòng phải dưới cùng (Figma): còn chỗ + hạn đăng ký, hoặc "Đã hết hạn đăng ký" khi sự kiện chưa xong mà đã đóng.
  const seatNote = open
    ? `Còn ${e.capacity - e.registered}/${e.capacity} chỗ · Hạn đăng ký ${e.deadline}`
    : e.status === 'sap-dien-ra' || e.status === 'dang-dien-ra'
      ? 'Đã hết hạn đăng ký'
      : ''

  return (
    <article
      className={`dn-card${e.featured ? ' is-featured' : ''}${hasPrimary ? ' has-primary' : ''}${e.reportSlug ? ' has-report' : ''}`}
    >
      <DateBox date={e.date} />
      <div className="dn-card-body">
        <EventTags
          event={e}
          showFeatured
          lead={
            registered && (
              // Điện thoại: nhãn "Đã đăng ký" đứng đầu dãy nhãn; máy tính hiện ở cột nút (CSS .dn-m-only).
              <EventPill tone="green" dot className="dn-m-only">
                Đã đăng ký
              </EventPill>
            )
          }
        />
        <h3 className="dn-card-title">
          <Link href={href}>{e.title}</Link>
        </h3>
        {/* Figma: dòng 1 ban tổ chức + thời gian, dòng 2 địa điểm. */}
        <p className="dn-card-meta">
          <span className="dn-meta-org">
            <BankOutlined /> {e.organizer}
          </span>
          <span>
            <ClockCircleOutlined /> {formatEventTime(e)}
          </span>
        </p>
        <p className="dn-card-meta">
          <span>
            <EnvironmentOutlined /> {e.location}
          </span>
        </p>
        {!registered && (e.status === 'sap-dien-ra' || e.status === 'dang-dien-ra') && (
          <p className={`dn-card-meta dn-m-only dn-seat-m${open ? ' is-open' : ''}`}>
            <span>
              <TicketIcon /> {seatShort}
            </span>
          </p>
        )}
        <p className="dn-card-summary">{e.summary}</p>
        <div className="dn-card-foot">
          <EventStats event={e} />
          {seatNote && <span className="dn-card-seat">{seatNote}</span>}
        </div>
      </div>
      <div className="dn-card-actions">
        {registered && (
          <EventPill tone="green" dot className="dn-d-only">
            Đã đăng ký
          </EventPill>
        )}
        {!ended && (
          // Điện thoại: nút "Đăng ký tham dự" tô đặc, "Xem mã QR" giữ viền (Figma) – CSS theo .is-qr.
          <span className={`dn-reg${registered ? ' is-qr' : ''}`}>
            <EventRegisterButton event={e} today={today} hideWhenClosed variant="primary-outline" block />
          </span>
        )}
        {e.reportSlug && (
          <Link href={`/su-kien/tong-hop/${e.reportSlug}`} className="dn-action">
            <BarChartOutlined /> Kết quả sự kiện
          </Link>
        )}
        <Link href={href} className="dn-action dn-action-detail">
          <RightOutlined /> <span className="dn-action-long">Xem chi tiết</span>
          <span className="dn-action-short">Chi tiết</span>
        </Link>
      </div>
    </article>
  )
}
