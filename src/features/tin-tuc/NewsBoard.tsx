'use client'

/**
 * Phần client trang /tin-tuc (ảnh "01 – Danh sách tin – Desktop 1440", "03 – Danh sách tin – Mobile 390"):
 * - Khung lọc: ô tìm (có nút x xoá hết, xoá xong bỏ luôn từ khoá đang lọc) + "Tìm kiếm"; hàng chip chuyên mục
 *   (máy tính; bấm là lọc ngay); "Bộ lọc nâng cao" gập/mở với Thời gian, Chuyên mục, Lĩnh vực, Sắp xếp
 *   (bản nháp, chỉ áp dụng khi bấm "Áp dụng" hoặc "Tìm kiếm"); "Đặt lại" về mặc định.
 * - "Tin nổi bật": 1 tin lớn + lưới 2×2 (ghim biên tập, không đổi theo bộ lọc).
 * - "Tin tức mới nhất": ô Sắp xếp nhanh, dòng "Hiển thị a–b trên tổng số N kết quả", thẻ ngang, phân trang 10 tin.
 *   Khi chưa lọc gì, bỏ 5 tin đã nằm ở "Tin nổi bật" để không lặp (đúng như ảnh); có lọc thì tìm trên toàn bộ.
 * - Cột phải (aside) do trang server truyền vào, đặt cạnh danh sách (điện thoại xếp xuống dưới).
 * Giá trị ban đầu đọc từ URL (?q=, ?chuyen-muc=) do trang truyền vào: khối Chuyên mục / Từ khóa ở trang chi tiết dẫn về đây.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Pagination } from 'antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { NEWS_CATEGORIES, NEWS_FIELDS, type NewsListItem } from '@/core/services/news'
import { newsHref, NewsDate, NewsMiniCard, NewsTag, NewsThumb } from './NewsParts'

const PAGE_SIZE = 10

type SortKey = 'moi' | 'cu' | 'xem'
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'moi', label: 'Mới nhất' },
  { value: 'cu', label: 'Cũ nhất' },
  { value: 'xem', label: 'Xem nhiều nhất' },
]

type Period = '7' | '30' | '90' | '365'
const PERIODS: { value: Period; label: string }[] = [
  { value: '7', label: '7 ngày qua' },
  { value: '30', label: '30 ngày qua' },
  { value: '90', label: '3 tháng qua' },
  { value: '365', label: '12 tháng qua' },
]

type Filters = { keyword: string; category: string | null; period: Period | null; field: string | null; sort: SortKey }
const EMPTY: Filters = { keyword: '', category: null, period: null, field: null, sort: 'moi' }

const categoryOptions = NEWS_CATEGORIES.map((c) => ({ value: c as string, label: c }))
const fieldOptions = NEWS_FIELDS.map((f) => ({ value: f, label: f }))

const DAY = 86400000

function applyFilters(list: NewsListItem[], f: Filters, now: number) {
  const kw = normalizeText(f.keyword.trim())
  const out = list.filter(
    (n) =>
      (!kw || normalizeText(`${n.title} ${n.summary} ${n.keywords.join(' ')}`).includes(kw)) &&
      (!f.category || n.category === f.category) &&
      (!f.field || n.field === f.field) &&
      (!f.period || now - new Date(n.publishedAt).getTime() <= Number(f.period) * DAY),
  )
  if (f.sort === 'xem') return out.sort((a, b) => b.views - a.views)
  const dir = f.sort === 'moi' ? -1 : 1
  return out.sort((a, b) => dir * a.publishedAt.localeCompare(b.publishedAt))
}

type Props = {
  news: NewsListItem[]
  featured: NewsListItem[]
  initial?: Partial<Filters>
  /** Cột phải (Chuyên mục, Tin xem nhiều, Từ khóa, Đăng ký nhận bản tin) dựng ở server. */
  aside: React.ReactNode
}

export function NewsBoard({ news, featured, initial, aside }: Props) {
  const start = { ...EMPTY, ...initial }
  const [draft, setDraft] = useState<Filters>(start)
  const [filters, setFilters] = useState<Filters>(start)
  const [advanced, setAdvanced] = useState(true)
  const [page, setPage] = useState(1)
  // Mốc "bây giờ" cố định cho cả phiên, để lọc theo thời gian không đổi kết quả giữa các lần render.
  const [now] = useState(() => Date.now())

  const isFiltered =
    !!filters.keyword.trim() || !!filters.category || !!filters.period || !!filters.field || filters.sort !== 'moi'
  const list = useMemo(() => {
    const featuredSlugs = new Set(featured.map((f) => f.slug))
    const pool = isFiltered ? news : news.filter((n) => !featuredSlugs.has(n.slug))
    return applyFilters(pool, filters, now)
  }, [news, featured, filters, isFiltered, now])

  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const from = list.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(page * PAGE_SIZE, list.length)

  const apply = (f: Filters) => {
    setFilters(f)
    setDraft(f)
    setPage(1)
  }
  // Chip chuyên mục và ô Sắp xếp nhanh lọc ngay, giữ nguyên các lựa chọn nháp khác đang nhập.
  const applyNow = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }))
    setDraft((d) => ({ ...d, ...patch }))
    setPage(1)
  }

  const [big, ...small] = featured

  return (
    <>
      <form
        className="tt-filter"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <div className="tt-search-row">
          <AppInput
            clearable
            aria-label="Tìm theo tiêu đề, nội dung tin tức"
            leadingIcon={<SvgIcon name="search" size={16} />}
            placeholder="Tìm theo tiêu đề, nội dung tin tức..."
            value={draft.keyword}
            onChange={(keyword) => {
              setDraft((d) => ({ ...d, keyword }))
              // Bấm x (hoặc xoá hết chữ) thì bỏ luôn từ khoá đang lọc, không cần bấm lại "Tìm kiếm".
              if (!keyword) applyNow({ keyword: '' })
            }}
          />
          <AppButton type="submit" variant="danger" leadingIcon={<SvgIcon name="search" size={16} />} label="Tìm kiếm" />
        </div>

        <div className="tt-chips" role="group" aria-label="Chuyên mục">
          {[null, ...NEWS_CATEGORIES].map((c) => {
            const active = filters.category === c
            return (
              <button
                key={c ?? 'all'}
                type="button"
                className={`tt-chip${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => applyNow({ category: c })}
              >
                {c ?? 'Tất cả'}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className={`tt-adv-toggle${advanced ? ' is-open' : ''}`}
          aria-expanded={advanced}
          aria-controls="tt-adv"
          onClick={() => setAdvanced((v) => !v)}
        >
          <SvgIcon name="filter" size={16} /> Bộ lọc nâng cao <SvgIcon name="chevron-down" size={16} />
        </button>

        {advanced && (
          <div id="tt-adv" className="tt-adv">
            <div className="tt-f">
              <span aria-hidden>Thời gian</span>
              <AppSelect<Period>
                aria-label="Thời gian"
                placeholder="Tất cả thời gian"
                options={PERIODS}
                value={draft.period}
                onChange={(v) => setDraft((d) => ({ ...d, period: (v as Period | null) ?? null }))}
              />
            </div>
            <div className="tt-f">
              <span aria-hidden>Chuyên mục</span>
              <AppSelect<string>
                aria-label="Chuyên mục"
                placeholder="Tất cả chuyên mục"
                options={categoryOptions}
                value={draft.category}
                onChange={(v) => setDraft((d) => ({ ...d, category: (v as string | null) ?? null }))}
              />
            </div>
            <div className="tt-f">
              <span aria-hidden>Lĩnh vực</span>
              <AppSelect<string>
                aria-label="Lĩnh vực"
                placeholder="Tất cả lĩnh vực"
                options={fieldOptions}
                value={draft.field}
                onChange={(v) => setDraft((d) => ({ ...d, field: (v as string | null) ?? null }))}
              />
            </div>
            <div className="tt-f">
              <span aria-hidden>Sắp xếp</span>
              <AppSelect<SortKey>
                aria-label="Sắp xếp"
                options={SORTS}
                value={draft.sort}
                allowClear={false}
                onChange={(v) => setDraft((d) => ({ ...d, sort: v as SortKey }))}
              />
            </div>
            <div className="tt-adv-actions">
              <AppButton type="button" variant="danger" label="Áp dụng" onClick={() => apply(draft)} />
              <AppButton type="button" variant="secondary-outline" label="Đặt lại" onClick={() => apply(EMPTY)} />
            </div>
          </div>
        )}
      </form>

      <div className="tt-layout">
        <div className="tt-main">
          <section aria-labelledby="tt-featured-title">
            <h2 id="tt-featured-title" className="tt-sec-title">
              Tin nổi bật
            </h2>
            <div className="tt-featured">
              {big && (
                <article className="tt-featured-big">
                  <NewsThumb item={big} className="tt-featured-thumb" />
                  <NewsTag>{big.category}</NewsTag>
                  <h3>
                    <Link href={newsHref(big.slug)}>{big.title}</Link>
                  </h3>
                  <NewsDate item={big} absolute />
                  <p>{big.summary}</p>
                </article>
              )}
              <ul className="tt-featured-grid">
                {small.map((n) => (
                  <li key={n.slug}>
                    <NewsMiniCard item={n} absolute />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="tt-latest-title" className="tt-latest">
            <div className="tt-latest-head">
              <h2 id="tt-latest-title" className="tt-latest-title">
                Tin tức mới nhất
              </h2>
              <div className="tt-quick-sort">
                <span aria-hidden>Sắp xếp</span>
                <AppSelect<SortKey>
                  aria-label="Sắp xếp"
                  options={SORTS}
                  value={filters.sort}
                  allowClear={false}
                  popupMatchSelectWidth={false}
                  onChange={(v) => applyNow({ sort: v as SortKey })}
                />
              </div>
            </div>
            <p className="tt-count" aria-live="polite">
              Hiển thị {from}–{to} trên tổng số {list.length} kết quả
            </p>

            {pageItems.length ? (
              <ul className="tt-rows">
                {pageItems.map((n) => (
                  <li key={n.slug}>
                    <article className="tt-row">
                      <NewsThumb item={n} className="tt-row-thumb" />
                      <div className="tt-row-body">
                        <NewsTag>{n.category}</NewsTag>
                        <h3 className="tt-row-title">
                          <Link href={newsHref(n.slug)}>{n.title}</Link>
                        </h3>
                        <NewsDate item={n} />
                        <p className="tt-row-summary">{n.summary}</p>
                        <Link href={newsHref(n.slug)} className="tt-more" aria-label={`Chi tiết: ${n.title}`}>
                          Chi tiết <SvgIcon name="chevron-right-14" size={14} />
                        </Link>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tt-empty">Không tìm thấy tin phù hợp.</p>
            )}

            {list.length > 0 && (
              <div className="tt-pager">
                <span>Tổng cộng: {list.length}</span>
                <Pagination
                  className="tt-pagination"
                  total={list.length}
                  current={page}
                  pageSize={PAGE_SIZE}
                  showSizeChanger={false}
                  onChange={(p) => {
                    setPage(p)
                    document.getElementById('tt-latest-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                />
              </div>
            )}
          </section>
        </div>
        <aside className="tt-aside">{aside}</aside>
      </div>
    </>
  )
}
