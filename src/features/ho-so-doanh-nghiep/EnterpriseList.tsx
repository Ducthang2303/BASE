'use client'

/**
 * Phần tương tác của trang "Hồ sơ doanh nghiệp" (Figma "MH - Hồ sơ doanh nghiệp" web, mobile, bộ lọc).
 * - Máy tính: khối "Tra cứu doanh nghiệp" (lọc khi bấm "Tìm kiếm") + lưới thẻ 4 cột.
 * - Điện thoại (≤ 860px, ẩn/hiện bằng CSS): ô tìm kiếm + nút lọc + thẻ điều kiện, danh sách dạng hàng,
 *   bảng bộ lọc trượt từ đáy (áp dụng khi bấm "Xem N kết quả").
 * Lọc, sắp xếp, phân trang làm phía client trên dữ liệu mẫu. Chưa có trang chi tiết nên thẻ chưa bấm được.
 */

import { useState } from 'react'
import { CloseOutlined, FilterOutlined, RightOutlined, SearchOutlined, SortAscendingOutlined } from '@ant-design/icons'
import { Drawer, Dropdown } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { useSwipeDownClose } from '@/shared/hooks/useSwipeDownClose'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { Enterprise } from '@/core/types/enterprise'

const PAGE_SIZE = 12

type FilterKey = 'province' | 'district' | 'industry' | 'type'
type Filters = { keyword: string } & Record<FilterKey, string | null>
const EMPTY: Filters = { keyword: '', province: null, district: null, industry: null, type: null }
const FILTER_KEYS: FilterKey[] = ['province', 'district', 'industry', 'type']

type SortKey = 'az' | 'za' | 'new'
const SORTS: { value: SortKey; label: string; short: string }[] = [
  { value: 'az', label: 'Tên doanh nghiệp (A – Z)', short: 'Tên A – Z' },
  { value: 'za', label: 'Tên doanh nghiệp (Z – A)', short: 'Tên Z – A' },
  { value: 'new', label: 'Mới cập nhật', short: 'Mới cập nhật' },
]

function applyFilters(items: Enterprise[], filters: Filters) {
  const needle = normalizeText(filters.keyword.trim())
  return items.filter(
    (e) =>
      (!needle || normalizeText(e.name).includes(needle)) &&
      FILTER_KEYS.every((key) => !filters[key] || e[key] === filters[key]),
  )
}

const optionsOf = (items: Enterprise[], key: FilterKey) =>
  [...new Set(items.map((e) => e[key]))].sort((a, b) => a.localeCompare(b, 'vi')).map((v) => ({ value: v, label: v }))

export function EnterpriseList({ enterprises }: { enterprises: Enterprise[] }) {
  // draft: đang chọn trên form; filters: đã áp dụng. Figma lọc khi bấm "Tìm kiếm", không lọc theo từng lựa chọn.
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState<SortKey>('az')
  const [page, setPage] = useState(1)
  // Bảng bộ lọc điện thoại giữ bản nháp riêng (kể cả cách sắp xếp); null là đang đóng.
  const [sheet, setSheet] = useState<(Filters & { sort: SortKey }) | null>(null)
  useSwipeDownClose(sheet !== null, () => setSheet(null), 'ent-sheet')

  const matched = applyFilters(enterprises, filters)
  const sorted = [...matched].sort((a, b) =>
    sort === 'new' ? b.updatedAt.localeCompare(a.updatedAt) : (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name, 'vi'),
  )
  const start = (page - 1) * PAGE_SIZE
  const items = sorted.slice(start, start + PAGE_SIZE)
  const chips = FILTER_KEYS.filter((key) => filters[key])

  /** Đổi điều kiện thì về trang 1: trang đang xem có thể vượt quá số trang mới. */
  const apply = (next: Filters) => {
    setDraft(next)
    setFilters(next)
    setPage(1)
  }

  /** Bỏ tỉnh/đổi tỉnh thì quận/huyện cũ không còn đúng. */
  const withValue = <T extends Filters>(current: T, key: FilterKey, value: string | null): T => ({
    ...current,
    [key]: value,
    ...(key === 'province' && { district: null }),
  })

  const select = (
    values: Filters,
    onPick: (key: FilterKey, value: string | null) => void,
    key: FilterKey,
    placeholder: string,
    ariaLabel: string,
  ) => (
    <AppSelect<string>
      aria-label={ariaLabel}
      placeholder={placeholder}
      showSearch
      allowClear
      // Quận/huyện chỉ liệt kê trong tỉnh đang chọn.
      options={optionsOf(
        key === 'district' && values.province ? enterprises.filter((e) => e.province === values.province) : enterprises,
        key,
      )}
      value={values[key]}
      onChange={(v) => onPick(key, (v as string | null) ?? null)}
    />
  )

  const pickDraft = (key: FilterKey, value: string | null) => setDraft((d) => withValue(d, key, value))
  const pickSheet = (key: FilterKey, value: string | null) => setSheet((s) => s && withValue(s, key, value))

  return (
    <>
      <div className="ent-mobile-search">
        <div className="ent-mobile-search-row">
          <AppSearch
            aria-label="Tên doanh nghiệp"
            placeholder="Nhập tên doanh nghiệp"
            value={filters.keyword}
            onChange={(keyword) => apply({ ...filters, keyword })}
          />
          <button type="button" className="ent-filter-button" aria-label="Bộ lọc" onClick={() => setSheet({ ...filters, sort })}>
            <FilterOutlined />
            {chips.length > 0 && <span className="ent-filter-badge">{chips.length}</span>}
          </button>
        </div>
        {chips.length > 0 && (
          <ul className="ent-chips">
            {chips.map((key) => (
              <li key={key}>
                <button type="button" aria-label={`Bỏ lọc ${filters[key]}`} onClick={() => apply(withValue(filters, key, null))}>
                  {filters[key]} <CloseOutlined />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="container ent-body">
        <SectionCard title="Tra cứu doanh nghiệp" className="ent-card ent-lookup">
          <form
            className="ent-filter"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              apply(draft)
            }}
          >
            <div className="ent-filter-name">
              <AppSearch
                aria-label="Tên doanh nghiệp"
                placeholder="Nhập tên doanh nghiệp"
                value={draft.keyword}
                onChange={(keyword) => setDraft((d) => ({ ...d, keyword }))}
                onSearch={(keyword) => apply({ ...draft, keyword })}
              />
            </div>
            {select(draft, pickDraft, 'province', 'Tỉnh/Thành phố', 'Tỉnh/Thành phố')}
            {select(draft, pickDraft, 'district', 'Quận/Huyện', 'Quận/Huyện')}
            <div className="ent-filter-half">
              {select(draft, pickDraft, 'industry', 'Tìm kiếm theo lĩnh vực ngành nghề', 'Lĩnh vực ngành nghề')}
            </div>
            <div className="ent-filter-half">
              {select(draft, pickDraft, 'type', 'Tìm kiếm theo loại hình doanh nghiệp', 'Loại hình doanh nghiệp')}
            </div>
            <div className="ent-filter-actions">
              <AppButton type="submit" variant="danger" className="ent-search-button" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
              <AppButton variant="primary-link" className="ent-clear" label="Xoá bộ lọc" onClick={() => apply(EMPTY)} />
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Doanh nghiệp nhỏ và vừa" className="ent-card">
          <div className="ent-toolbar">
            <p className="ent-count">
              {matched.length
                ? `Hiển thị ${start + 1} đến ${start + items.length} trong tổng số ${matched.length} kết quả`
                : 'Không tìm thấy doanh nghiệp phù hợp'}
            </p>
            <p className="ent-count-mobile">{matched.length} doanh nghiệp</p>
            <div className="ent-sort">
              <span>Sắp xếp:</span>
              <AppSelect<SortKey>
                aria-label="Sắp xếp"
                allowClear={false}
                options={SORTS}
                value={sort}
                onChange={(v) => {
                  setSort(v as SortKey)
                  setPage(1)
                }}
              />
            </div>
            <Dropdown
              trigger={['click']}
              placement="bottomRight"
              menu={{
                selectedKeys: [sort],
                items: SORTS.map((s) => ({ key: s.value, label: s.short })),
                onClick: ({ key }) => {
                  setSort(key as SortKey)
                  setPage(1)
                },
              }}
            >
              <button type="button" className="ent-sort-mobile">
                <SortAscendingOutlined /> {SORTS.find((s) => s.value === sort)?.short}
              </button>
            </Dropdown>
          </div>

          <ul className="ent-grid">
            {items.map((e) => (
              <li key={e.id}>
                <span className="ent-logo" aria-hidden>
                  <b style={{ background: e.color }}>{e.initials}</b>
                </span>
                <h3>{e.name}</h3>
                <RightOutlined className="ent-arrow" aria-hidden />
              </li>
            ))}
          </ul>

          <div className="ent-footer">
            <span>Tổng cộng: {matched.length}</span>
            {matched.length > PAGE_SIZE && (
              <AppPagination
                total={matched.length}
                pageIndex={page}
                pageSize={PAGE_SIZE}
                showTotal={false}
                showJump={false}
                onChange={(p) => setPage(p)}
              />
            )}
          </div>
        </SectionCard>
      </div>

      <Drawer
        open={sheet !== null}
        onClose={() => setSheet(null)}
        placement="bottom"
        size="auto"
        title="Bộ lọc tìm kiếm"
        closable={{ placement: 'end' }}
        className="ent-sheet"
        // Figma: thanh tab đáy vẫn thấy được dưới bảng lọc.
        rootStyle={{ bottom: 'calc(var(--tabbar-height) + env(safe-area-inset-bottom))' }}
        styles={{ wrapper: { borderRadius: '20px 20px 0 0', overflow: 'hidden', maxHeight: '100%' } }}
      >
        {sheet && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const { sort: nextSort, ...next } = sheet
              setSort(nextSort)
              apply(next)
              setSheet(null)
            }}
          >
            <div className="ent-sheet-field">
              <span>Tên doanh nghiệp</span>
              <AppSearch
                aria-label="Tên doanh nghiệp"
                placeholder="Nhập tên doanh nghiệp"
                value={sheet.keyword}
                onChange={(keyword) => setSheet((s) => s && { ...s, keyword })}
              />
            </div>
            <div className="ent-sheet-field">
              <span>Tỉnh/Thành phố</span>
              {select(sheet, pickSheet, 'province', 'Chọn tỉnh/thành phố', 'Tỉnh/Thành phố')}
            </div>
            <div className="ent-sheet-field">
              <span>Quận/Huyện</span>
              {select(sheet, pickSheet, 'district', 'Chọn quận/huyện', 'Quận/Huyện')}
            </div>
            <div className="ent-sheet-field">
              <span>Lĩnh vực ngành nghề</span>
              {select(sheet, pickSheet, 'industry', 'Chọn lĩnh vực ngành nghề', 'Lĩnh vực ngành nghề')}
            </div>
            <div className="ent-sheet-field">
              <span>Loại hình doanh nghiệp</span>
              {select(sheet, pickSheet, 'type', 'Chọn loại hình doanh nghiệp', 'Loại hình doanh nghiệp')}
            </div>
            <fieldset className="ent-sheet-sort">
              <legend>Sắp xếp theo</legend>
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={sheet.sort === s.value}
                  onClick={() => setSheet({ ...sheet, sort: s.value })}
                >
                  {s.short}
                </button>
              ))}
            </fieldset>
            <div className="ent-sheet-actions">
              <AppButton variant="primary-outline" label="Đặt lại" onClick={() => setSheet({ ...EMPTY, sort: 'az' })} />
              <AppButton type="submit" variant="danger" label={`Xem ${applyFilters(enterprises, sheet).length} kết quả`} />
            </div>
          </form>
        )}
      </Drawer>
    </>
  )
}
