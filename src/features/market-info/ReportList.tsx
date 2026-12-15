'use client'

/**
 * Nội dung hai trang danh sách báo cáo dùng chung giao diện: "Báo cáo ngành" và "Báo cáo thị trường" (Figma web +
 * điện thoại: tìm nhanh, tìm nâng cao, bảng bộ lọc trượt). Khác nhau giữa hai trang nằm ở `config` (chữ, lĩnh vực /
 * nhà cung cấp chọn sẵn, nhóm nút lĩnh vực phổ biến), xem REPORT_CONFIG ở services/market-info.
 * - Web: cột "Tìm nhanh" bên trái (lĩnh vực / nhà cung cấp, bấm là lọc ngay), khối Tìm nhanh | Tìm nâng cao
 *   (lọc khi bấm "Tìm kiếm"), kết quả dạng lưới 3 cột, 6 thẻ/trang.
 * - Điện thoại (≤ 860px, CSS chọn bản): ô tìm, nút "Bộ lọc (n)" + thẻ điều kiện, danh sách hàng tự tải thêm khi cuộn,
 *   bảng lọc trượt từ đáy có 2 tab (áp dụng khi bấm nút cuối bảng).
 * - URL: `?linh-vuc=<tên>` chọn sẵn lĩnh vực, `?tab=nang-cao` mở tab Tìm nâng cao. Đọc ở client để trang vẫn là
 *   HTML tĩnh (cùng cách với features/feedback/FeedbackScreen).
 * Thẻ báo cáo dẫn sang trang chi tiết `<config.path>/<slug>`.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import {
  ClockCircleOutlined,
  DownOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  FilterOutlined,
  LeftOutlined,
  ReloadOutlined,
  SearchOutlined,
  SortAscendingOutlined,
  UnorderedListOutlined,
  UpOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Checkbox, Drawer, Dropdown } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { MARKET_INFO_PATH } from '@/core/services/market-info'
import { useSwipeDownClose } from '@/shared/hooks/useSwipeDownClose'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { ReportConfig, ReportItem, ReportList as Data } from '@/core/types/market-info'

/** Web: 6 thẻ/trang (Figma "Hiển thị 1 đến 6"). Điện thoại: tải thêm từng 5 báo cáo khi cuộn. */
const PAGE_SIZE = 6
const MOBILE_STEP = 5
/** Bảng lọc điện thoại hiện 7 lĩnh vực đầu, phần còn lại sau "Xem thêm". */
const SHEET_FIELDS = 7

type Filters = { field: string | null; supplier: string | null; free: boolean; paid: boolean; keyword: string }
/** Điều kiện ban đầu / sau "Thiết lập lại": lĩnh vực và nhà cung cấp chọn sẵn của từng loại báo cáo. */
const emptyOf = (config: ReportConfig): Filters => ({ field: config.allField, supplier: config.allSupplier, free: false, paid: false, keyword: '' })

type Tab = 'quick' | 'advanced'
type SortKey = 'new' | 'old' | 'views' | 'downloads'
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'new', label: 'Mới nhất' },
  { value: 'old', label: 'Cũ nhất' },
  { value: 'views', label: 'Xem nhiều nhất' },
  { value: 'downloads', label: 'Tải nhiều nhất' },
]

/** Chọn cả hai ô loại báo cáo hoặc không chọn ô nào đều là không lọc theo loại. */
const typeOf = (f: Filters): 'free' | 'paid' | null => (f.free === f.paid ? null : f.free ? 'free' : 'paid')

function applyFilters(reports: ReportItem[], f: Filters, config: ReportConfig) {
  const words = normalizeText(f.keyword.trim()).split(/\s+/).filter(Boolean)
  const type = typeOf(f)
  return reports.filter(
    (r) =>
      // Lĩnh vực / nhà cung cấp "tất cả" (vd "Thị trường") không lọc.
      (!f.field || f.field === config.allField || r.field === f.field) &&
      (!f.supplier || f.supplier === config.allSupplier || r.org === f.supplier) &&
      (!type || r.free === (type === 'free')) &&
      // Nhiều từ: báo cáo phải chứa tất cả các từ (Figma "một hoặc nhiều từ mô tả").
      words.every((w) => normalizeText(`${r.title} ${r.org} ${r.field}`).includes(w)),
  )
}

/** Các điều kiện đang lọc, dùng cho thẻ điều kiện (điện thoại) và dòng tóm tắt (web). */
function conditions(f: Filters): { key: string; label: string; clear: Partial<Filters> }[] {
  const type = typeOf(f)
  return [
    ...(f.field ? [{ key: 'field', label: f.field, clear: { field: null } }] : []),
    ...(f.supplier ? [{ key: 'supplier', label: f.supplier, clear: { supplier: null } }] : []),
    ...(type ? [{ key: 'type', label: type === 'free' ? 'Báo cáo miễn phí' : 'Báo cáo phải trả phí', clear: { free: false, paid: false } }] : []),
  ]
}

const noSubscribe = () => () => {}
/** Query string đọc ở client: server trả rỗng nên HTML tĩnh là trang chưa lọc, hydrate xong mới áp `?linh-vuc=`. */
const useQuery = () => new URLSearchParams(useSyncExternalStore(noSubscribe, () => window.location.search, () => ''))

function ReportCard({ report, href, stats }: { report: ReportItem; href: string; stats?: boolean }) {
  return (
    <li className="br-card">
      <span className={`br-cover is-${report.tone}`} aria-hidden>
        <FileOutlined />
      </span>
      <div>
        <h3 title={report.title}>
          <Link href={href}>{report.title}</Link>
        </h3>
        <p>
          <span>
            <ClockCircleOutlined aria-hidden /> {report.date}
          </span>
          <span>
            <UserOutlined aria-hidden /> {report.org}
          </span>
        </p>
        {stats && (
          <p className="br-stats">
            <span>
              <EyeOutlined aria-label="Lượt xem" /> {report.views}
            </span>
            <span>
              <DownloadOutlined aria-label="Lượt tải" /> {report.downloads}
            </span>
          </p>
        )}
      </div>
    </li>
  )
}

const tabLabels: Record<Tab, string> = { quick: 'Tìm nhanh', advanced: 'Tìm nâng cao' }

/** Hai tab dùng chung cho khối web và bảng lọc điện thoại. */
function Tabs({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <div className="br-tabs" role="tablist">
      {(Object.keys(tabLabels) as Tab[]).map((key) => (
        <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => onChange(key)}>
          {tabLabels[key]}
        </button>
      ))}
    </div>
  )
}

/**
 * @param config Chữ và mặc định của trang (REPORT_CONFIG[kind]).
 * @param data   Lĩnh vực, nhà cung cấp, báo cáo.
 */
export function ReportList({ config, data }: { config: ReportConfig; data: Data }) {
  const empty = emptyOf(config)
  const query = useQuery()
  const urlField = query.get('linh-vuc')
  // Giá trị lấy từ URL chỉ nhận khi đúng tên một lĩnh vực; người dùng đổi thì state riêng thắng URL.
  const fromUrl: Filters = { ...empty, field: urlField && data.fields.includes(urlField) ? urlField : empty.field }
  const [appliedState, setApplied] = useState<Filters | null>(null)
  const [draftState, setDraft] = useState<Filters | null>(null)
  const [tabState, setTab] = useState<Tab | null>(null)
  const filters = appliedState ?? fromUrl
  const draft = draftState ?? filters
  const tab = tabState ?? (query.get('tab') === 'nang-cao' ? 'advanced' : 'quick')

  const [sort, setSort] = useState<SortKey>('new')
  const [page, setPage] = useState(1)
  const [shown, setShown] = useState(MOBILE_STEP)
  const [open, setOpen] = useState({ fields: true, suppliers: false })
  // Bảng lọc điện thoại: bản nháp riêng (null là đang đóng) + tab đang xem.
  const [sheet, setSheet] = useState<Filters | null>(null)
  const [sheetTab, setSheetTab] = useState<Tab>('quick')
  const [allFields, setAllFields] = useState(false)
  useSwipeDownClose(sheet !== null, () => setSheet(null), 'br-sheet')

  // 'new' là thứ tự dữ liệu (đã newest-first, Figma không xếp theo ngày); 'old' là đảo ngược.
  const matched = applyFilters(data.reports, filters, config).sort((a, b) => {
    if (sort === 'views') return b.views - a.views
    if (sort === 'downloads') return b.downloads - a.downloads
    return 0
  })
  if (sort === 'old') matched.reverse()
  const pages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE))
  // Kẹp trang hiện tại phòng khi đổi điều kiện làm số trang giảm.
  const current = Math.min(page, pages)
  const from = (current - 1) * PAGE_SIZE
  const rows = matched.slice(from, from + PAGE_SIZE)
  const chips = conditions(filters)

  /** Đổi điều kiện thì về trang 1 và danh sách điện thoại về đầu. */
  const apply = (next: Filters) => {
    setApplied(next)
    setDraft(next)
    setPage(1)
    setShown(MOBILE_STEP)
  }
  const pickSort = (value: SortKey) => {
    setSort(value)
    setPage(1)
  }

  // Điện thoại: cuộn tới cuối danh sách thì tải thêm.
  const sentinel = useRef<HTMLDivElement>(null)
  const hasMore = shown < matched.length
  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasMore) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) setShown((n) => n + MOBILE_STEP)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, shown])

  const fieldOptions = data.fields.map((v) => ({ value: v, label: v }))
  const supplierOptions = data.suppliers.map((v) => ({ value: v, label: v }))

  /** Ô chọn lĩnh vực / nhà cung cấp dùng cho cả hai tab và bảng lọc. */
  const pick = (
    values: Filters,
    set: (next: Filters) => void,
    key: 'field' | 'supplier',
    placeholder: string,
    ariaLabel: string,
  ) => (
    <AppSelect<string>
      aria-label={ariaLabel}
      placeholder={placeholder}
      showSearch
      allowClear
      options={key === 'field' ? fieldOptions : supplierOptions}
      value={values[key]}
      onChange={(v) => set({ ...values, [key]: (v as string | null) ?? null })}
    />
  )

  const typeBoxes = (values: Filters, set: (next: Filters) => void) => (
    <div className="br-types">
      <Checkbox checked={values.paid} onChange={(e) => set({ ...values, paid: e.target.checked })}>
        Báo cáo phải trả phí
      </Checkbox>
      <Checkbox checked={values.free} onChange={(e) => set({ ...values, free: e.target.checked })}>
        Báo cáo miễn phí
      </Checkbox>
    </div>
  )

  const keywordBox = (values: Filters, set: (next: Filters) => void) => (
    <AppSearch
      aria-label="Thông tin về báo cáo nghiên cứu"
      placeholder="Nhập một hoặc nhiều từ mô tả thông tin báo cáo"
      value={values.keyword}
      onChange={(keyword) => set({ ...values, keyword })}
    />
  )

  const summary = [
    matched.length
      ? `Hiển thị ${from + 1} đến ${from + rows.length} trong tổng số ${matched.length} kết quả`
      : 'Không tìm thấy báo cáo phù hợp',
    ...chips.map((c) => c.label),
  ].join(' · ')

  const sideItem = (label: string, selected: boolean, onClick: () => void) => (
    <li key={label}>
      <button type="button" aria-pressed={selected} className={selected ? 'is-active' : undefined} onClick={onClick}>
        <span>{label}</span>
      </button>
    </li>
  )

  return (
    <>
      <div className="br-mobile br-top">
        <AppSearch
          aria-label={config.searchHint.replace('...', '')}
          placeholder={config.searchHint}
          value={filters.keyword}
          onChange={(keyword) => apply({ ...filters, keyword })}
        />
        <div className="br-chips">
          <button
            type="button"
            className="br-filter-button"
            onClick={() => {
              setSheet({ ...filters })
              setSheetTab('quick')
            }}
          >
            <FilterOutlined /> Bộ lọc ({chips.length})
          </button>
          {chips.map((c) => (
            <button key={c.key} type="button" className="br-chip" aria-label={`Bỏ lọc ${c.label}`} onClick={() => apply({ ...filters, ...c.clear })}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="container br-body">
        <aside className="br-web br-side" aria-label="Tìm nhanh">
          <SectionCard title="Tìm nhanh" className="br-card-box">
            <button type="button" className="br-acc" aria-expanded={open.fields} onClick={() => setOpen((o) => ({ ...o, fields: !o.fields }))}>
              <UnorderedListOutlined aria-hidden /> <span>Lĩnh vực nghiên cứu</span> {open.fields ? <UpOutlined aria-hidden /> : <DownOutlined aria-hidden />}
            </button>
            {open.fields && (
              <ul className="br-side-list">
                {data.fields.map((f) => sideItem(f, filters.field === f, () => apply({ ...filters, field: filters.field === f ? null : f })))}
              </ul>
            )}
            <button type="button" className="br-acc" aria-expanded={open.suppliers} onClick={() => setOpen((o) => ({ ...o, suppliers: !o.suppliers }))}>
              <UserOutlined aria-hidden /> <span>Nhà cung cấp</span> {open.suppliers ? <UpOutlined aria-hidden /> : <DownOutlined aria-hidden />}
            </button>
            {open.suppliers && (
              <ul className="br-side-list">
                {data.suppliers.map((s) => sideItem(s, filters.supplier === s, () => apply({ ...filters, supplier: filters.supplier === s ? null : s })))}
              </ul>
            )}
          </SectionCard>
        </aside>

        <div className="br-main">
          <Link href={MARKET_INFO_PATH} className="br-web br-back">
            <LeftOutlined aria-hidden /> Quay lại
          </Link>

          <section className="br-web br-search" aria-label={`Tìm kiếm ${config.title.toLowerCase()}`}>
            <Tabs tab={tab} onChange={setTab} />
            <form
              className="br-form"
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                apply(draft)
              }}
            >
              {tab === 'quick' ? (
                <>
                  <label>
                    <span>Lĩnh vực nghiên cứu</span>
                    {pick(draft, setDraft, 'field', 'Chọn lĩnh vực nghiên cứu', 'Lĩnh vực nghiên cứu')}
                  </label>
                  <label>
                    <span>Thông tin nhà cung cấp</span>
                    {pick(draft, setDraft, 'supplier', 'Chọn nhà cung cấp', 'Thông tin nhà cung cấp')}
                  </label>
                </>
              ) : (
                <>
                  <label>
                    <span>Nhà cung cấp</span>
                    {pick(draft, setDraft, 'supplier', 'Chọn nhà cung cấp', 'Nhà cung cấp')}
                  </label>
                  <div className="br-field">
                    <span>Loại báo cáo</span>
                    {typeBoxes(draft, setDraft)}
                  </div>
                  <label>
                    <span>Lĩnh vực nghiên cứu</span>
                    {pick(draft, setDraft, 'field', 'Chọn lĩnh vực nghiên cứu', 'Lĩnh vực nghiên cứu')}
                  </label>
                  <label>
                    <span>Thông tin về báo cáo nghiên cứu</span>
                    {keywordBox(draft, setDraft)}
                  </label>
                </>
              )}
              <div className="br-form-actions">
                <AppButton type="submit" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
                <AppButton variant="primary-outline" leadingIcon={<ReloadOutlined />} label="Thiết lập lại" onClick={() => apply(empty)} />
              </div>
            </form>
          </section>

          <SectionCard title={config.resultTitle} className="br-card-box br-results">
            <div className="br-toolbar">
              <p className="br-web br-count">{summary}</p>
              <p className="br-mobile br-count">{matched.length} kết quả</p>
              <div className="br-web br-sort">
                <AppSelect<SortKey>
                  aria-label="Sắp xếp"
                  allowClear={false}
                  prefix="Sắp xếp:"
                  options={SORTS}
                  value={sort}
                  onChange={(v) => pickSort(v as SortKey)}
                />
              </div>
              <Dropdown
                trigger={['click']}
                placement="bottomRight"
                menu={{ selectedKeys: [sort], items: SORTS.map((s) => ({ key: s.value, label: s.label })), onClick: ({ key }) => pickSort(key as SortKey) }}
              >
                <button type="button" className="br-mobile br-sort-mobile">
                  <SortAscendingOutlined /> {SORTS.find((s) => s.value === sort)?.label}
                </button>
              </Dropdown>
            </div>

            <ul className="br-web br-grid">
              {rows.map((r) => (
                <ReportCard key={r.id} report={r} href={`${config.path}/${r.slug}`} />
              ))}
            </ul>
            <ul className="br-mobile br-list">
              {matched.slice(0, shown).map((r) => (
                <ReportCard key={r.id} report={r} href={`${config.path}/${r.slug}`} stats />
              ))}
            </ul>
            {!matched.length && <p className="br-empty">Không tìm thấy báo cáo phù hợp.</p>}
            {hasMore && (
              <div ref={sentinel} className="br-mobile br-more">
                Cuộn xuống để tải thêm
              </div>
            )}

            <div className="br-web br-footer">
              <span>
                Trang {current}/{pages}
              </span>
              {matched.length > PAGE_SIZE && (
                <AppPagination total={matched.length} pageIndex={current} pageSize={PAGE_SIZE} showTotal={false} showJump={false} onChange={(p) => setPage(p)} />
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      <Drawer
        open={sheet !== null}
        onClose={() => setSheet(null)}
        placement="bottom"
        size="auto"
        title={sheetTab === 'quick' ? config.quickSheetTitle : 'Tìm kiếm nâng cao'}
        closable={{ placement: 'end' }}
        className="br-sheet"
        // Hai nút nằm ở footer của Drawer (ghim đáy bảng, ngoài vùng cuộn): để trong thân thì nút trôi giữa danh sách khi mở "Xem thêm".
        footer={
          sheet && (
            <div className="br-sheet-actions">
              <AppButton variant="primary-outline" leadingIcon={<ReloadOutlined />} label="Thiết lập lại" onClick={() => setSheet({ ...empty })} />
              <AppButton
                label={`${sheetTab === 'quick' ? 'Áp dụng' : 'Tìm kiếm'} (${applyFilters(data.reports, sheet, config).length})`}
                onClick={() => {
                  apply(sheet)
                  setSheet(null)
                }}
              />
            </div>
          )
        }
        // Figma Báo cáo ngành / thị trường: bảng lọc phủ cả thanh tab đáy (khác bảng lọc Hồ sơ doanh nghiệp để thanh tab hiện dưới bảng).
        styles={{ wrapper: { borderRadius: '20px 20px 0 0', overflow: 'hidden', maxHeight: '100%' } }}
      >
        {sheet && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              apply(sheet)
              setSheet(null)
            }}
          >
            <Tabs tab={sheetTab} onChange={setSheetTab} />
            <div className="br-sheet-body">
              {sheetTab === 'quick' ? (
                config.popularFields ? (
                  <>
                    <div className="br-field">
                      <span>Lĩnh vực nghiên cứu</span>
                      {pick(sheet, setSheet, 'field', 'Chọn lĩnh vực nghiên cứu', 'Lĩnh vực nghiên cứu')}
                    </div>
                    <div className="br-field">
                      <span>Thông tin nhà cung cấp</span>
                      {pick(sheet, setSheet, 'supplier', 'Chọn nhà cung cấp', 'Thông tin nhà cung cấp')}
                    </div>
                    <div className="br-field">
                      <span className="br-popular-title">Lĩnh vực thị trường phổ biến</span>
                      <div className="br-popular">
                        {config.popularFields.map((f) => (
                          <button key={f} type="button" aria-pressed={sheet.field === f} onClick={() => setSheet({ ...sheet, field: f })}>
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="br-field">
                      <span>Lĩnh vực nghiên cứu</span>
                      <ul className="br-radios">
                        {(allFields ? data.fields : data.fields.slice(0, SHEET_FIELDS)).map((f) => (
                          <li key={f}>
                            <label className={sheet.field === f ? 'is-active' : undefined}>
                              <input type="radio" name="br-field" checked={sheet.field === f} onChange={() => setSheet({ ...sheet, field: f })} />
                              <span>{f}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                      {data.fields.length > SHEET_FIELDS && (
                        <button type="button" className="br-expand" onClick={() => setAllFields((v) => !v)}>
                          {allFields ? 'Thu gọn' : `Xem thêm ${data.fields.length - SHEET_FIELDS} lĩnh vực`} <DownOutlined className={allFields ? 'is-open' : undefined} aria-hidden />
                        </button>
                      )}
                    </div>
                    <div className="br-field">
                      <span>Thông tin nhà cung cấp</span>
                      {pick(sheet, setSheet, 'supplier', 'Chọn nhà cung cấp', 'Thông tin nhà cung cấp')}
                    </div>
                  </>
                )
              ) : (
                <>
                  <div className="br-field">
                    <span>Nhà cung cấp</span>
                    {pick(sheet, setSheet, 'supplier', 'Chọn nhà cung cấp', 'Nhà cung cấp')}
                  </div>
                  <div className="br-field">
                    <span>Loại báo cáo</span>
                    {typeBoxes(sheet, setSheet)}
                  </div>
                  <div className="br-field">
                    <span>Lĩnh vực nghiên cứu</span>
                    {pick(sheet, setSheet, 'field', 'Chọn lĩnh vực nghiên cứu', 'Lĩnh vực nghiên cứu')}
                  </div>
                  <div className="br-field">
                    <span>Thông tin về báo cáo nghiên cứu</span>
                    {keywordBox(sheet, setSheet)}
                  </div>
                </>
              )}
            </div>
          </form>
        )}
      </Drawer>
    </>
  )
}
