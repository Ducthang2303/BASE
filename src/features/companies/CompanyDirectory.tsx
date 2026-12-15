'use client'

/**
 * Tra cứu Hồ sơ doanh nghiệp nhỏ và vừa (ảnh thiết kế "Hồ sơ doanh nghiệp danh sách - Bạn đọc" web + mobile,
 * "Hồ sơ doanh nghiệp · Bộ lọc - Bạn đọc").
 * - Máy tính: khối "Tra cứu doanh nghiệp" (tên, tỉnh, quận, lĩnh vực, loại hình; "Tìm kiếm" / "Xoá bộ lọc"),
 *   khối "Doanh nghiệp nhỏ và vừa": dòng "Hiển thị x đến y trong tổng số N kết quả" + Sắp xếp, lưới thẻ 4 cột, phân trang.
 * - Điện thoại (≤ 860px): ẩn khối Tra cứu; ô tìm tên + nút phễu (badge = số bộ lọc đang bật) mở sheet "Bộ lọc tìm kiếm",
 *   chip bộ lọc đang bật (bấm × để bỏ), "N doanh nghiệp" + nút sắp xếp (mở sheet), thẻ thành hàng ngang có mũi tên.
 * Bộ lọc máy tính và sheet sửa bản nháp, chỉ áp dụng khi bấm "Tìm kiếm" / "Xem N kết quả".
 */

import { useMemo, useState } from 'react'
import {
  CloseOutlined,
  FilterOutlined,
  RightOutlined,
  SearchOutlined,
  SortAscendingOutlined,
} from '@ant-design/icons'
import { Pagination } from 'antd'
import { Drawer } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { normalizeText } from '@/core/utils/helpers/slugify'
import {
  COMPANY_SECTORS,
  COMPANY_TYPE_LABELS,
  PROVINCES,
  PROVINCE_DISTRICTS,
  type Company,
  type CompanyType,
} from '@/core/services/companies'

const PAGE_SIZE = 12

type Filters = {
  keyword: string
  province: string | null
  district: string | null
  sector: string | null
  type: CompanyType | null
}
const EMPTY: Filters = { keyword: '', province: null, district: null, sector: null, type: null }

type SortKey = 'az' | 'za' | 'moi'
const SORTS: { value: SortKey; label: string; short: string }[] = [
  { value: 'az', label: 'Tên doanh nghiệp (A – Z)', short: 'Tên A – Z' },
  { value: 'za', label: 'Tên doanh nghiệp (Z – A)', short: 'Tên Z – A' },
  { value: 'moi', label: 'Mới cập nhật', short: 'Mới cập nhật' },
]

const provinceOptions = PROVINCES.map((p) => ({ value: p, label: p }))
const sectorOptions = COMPANY_SECTORS.map((s) => ({ value: s, label: s }))
const typeOptions = (Object.keys(COMPANY_TYPE_LABELS) as CompanyType[]).map((t) => ({
  value: t,
  label: COMPANY_TYPE_LABELS[t],
}))
const districtOptions = (province: string | null) =>
  (province ? PROVINCE_DISTRICTS[province] : []).map((d) => ({ value: d, label: d }))

function matches(c: Company, f: Filters) {
  const kw = normalizeText(f.keyword.trim())
  return (
    (!kw || normalizeText(c.name).includes(kw)) &&
    (!f.province || c.province === f.province) &&
    (!f.district || c.district === f.district) &&
    (!f.sector || c.sector === f.sector) &&
    (!f.type || c.type === f.type)
  )
}

function sortCompanies(list: Company[], sort: SortKey) {
  const copy = [...list]
  if (sort === 'moi') return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const dir = sort === 'az' ? 1 : -1
  return copy.sort((a, b) => dir * a.name.localeCompare(b.name, 'vi'))
}

export function CompanyDirectory({ companies }: { companies: Company[] }) {
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState<SortKey>('az')
  const [draftSort, setDraftSort] = useState<SortKey>('az')
  const [page, setPage] = useState(1)
  const [sheetOpen, setSheetOpen] = useState(false)

  const list = useMemo(
    () => sortCompanies(companies.filter((c) => matches(c, filters)), sort),
    [companies, filters, sort],
  )
  const draftCount = useMemo(() => companies.filter((c) => matches(c, draft)).length, [companies, draft])
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const from = list.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(page * PAGE_SIZE, list.length)

  const apply = (f: Filters) => {
    setFilters(f)
    setDraft(f)
    setPage(1)
  }
  // Ô tìm / chip trên điện thoại: áp dụng ngay.
  const applyNow = (patch: Partial<Filters>) => apply({ ...filters, ...patch })

  // Chip bộ lọc đang bật (điện thoại). Bỏ tỉnh thì bỏ luôn quận.
  const chips: { key: string; label: string; clear: Partial<Filters> }[] = []
  if (filters.province) chips.push({ key: 'province', label: filters.province, clear: { province: null, district: null } })
  if (filters.district) chips.push({ key: 'district', label: filters.district, clear: { district: null } })
  if (filters.sector) chips.push({ key: 'sector', label: filters.sector, clear: { sector: null } })
  if (filters.type) chips.push({ key: 'type', label: COMPANY_TYPE_LABELS[filters.type], clear: { type: null } })

  const openSheet = () => {
    setDraft(filters)
    setDraftSort(sort)
    setSheetOpen(true)
  }

  const setProvince = (province: string | null) => setDraft((d) => ({ ...d, province, district: null }))

  return (
    <div className="hs-dir">
      {/* ===== Điện thoại: tìm kiếm + nút lọc + chip ===== */}
      <div className="hs-mbar">
        <div className="hs-msearch">
          <AppInput
            clearable
            aria-label="Tên doanh nghiệp"
            leadingIcon={<SearchOutlined />}
            placeholder="Nhập tên doanh nghiệp"
            value={filters.keyword}
            onChange={(keyword) => applyNow({ keyword })}
          />
          <button type="button" className="hs-mfilter-btn" aria-label="Bộ lọc tìm kiếm" onClick={openSheet}>
            <FilterOutlined />
            {chips.length > 0 && <span className="hs-badge">{chips.length}</span>}
          </button>
        </div>
        {chips.length > 0 && (
          <ul className="hs-chips" aria-label="Bộ lọc đang áp dụng">
            {chips.map((c) => (
              <li key={c.key}>
                <span className="hs-chip">
                  {c.label}
                  <button type="button" aria-label={`Bỏ lọc ${c.label}`} onClick={() => applyNow(c.clear)}>
                    <CloseOutlined />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="container hs-body">
        {/* ===== Máy tính: khối Tra cứu ===== */}
        <SectionCard title="Tra cứu doanh nghiệp" className="hs-search-card">
          <form
            className="hs-form"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              apply(draft)
            }}
          >
            <div className="hs-form-row is-top">
              <AppInput
                clearable
                aria-label="Tên doanh nghiệp"
                leadingIcon={<SearchOutlined />}
                placeholder="Nhập tên doanh nghiệp"
                value={draft.keyword}
                onChange={(keyword) => {
                  setDraft((d) => ({ ...d, keyword }))
                  // Bấm x (hoặc xoá hết chữ) thì bỏ luôn từ khoá đang lọc, không cần bấm lại "Tìm kiếm".
                  if (!keyword) {
                    setFilters((f) => ({ ...f, keyword: '' }))
                    setPage(1)
                  }
                }}
              />
              <AppSelect<string>
                aria-label="Tỉnh/Thành phố"
                placeholder="Tỉnh/Thành phố"
                showSearch
                options={provinceOptions}
                value={draft.province}
                onChange={(v) => setProvince((v as string | null) ?? null)}
              />
              <AppSelect<string>
                aria-label="Quận/Huyện"
                placeholder="Quận/Huyện"
                showSearch
                options={districtOptions(draft.province)}
                value={draft.district}
                onChange={(v) => setDraft((d) => ({ ...d, district: (v as string | null) ?? null }))}
              />
            </div>
            <div className="hs-form-row">
              <AppSelect<string>
                aria-label="Lĩnh vực ngành nghề"
                placeholder="Tìm kiếm theo lĩnh vực ngành nghề"
                showSearch
                options={sectorOptions}
                value={draft.sector}
                onChange={(v) => setDraft((d) => ({ ...d, sector: (v as string | null) ?? null }))}
              />
              <AppSelect<CompanyType>
                aria-label="Loại hình doanh nghiệp"
                placeholder="Tìm kiếm theo loại hình doanh nghiệp"
                options={typeOptions}
                value={draft.type}
                onChange={(v) => setDraft((d) => ({ ...d, type: (v as CompanyType | null) ?? null }))}
              />
            </div>
            <div className="hs-form-actions">
              <AppButton type="submit" variant="danger" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
              <button type="button" className="hs-clear" onClick={() => apply(EMPTY)}>
                Xoá bộ lọc
              </button>
            </div>
          </form>
        </SectionCard>

        {/* ===== Danh sách ===== */}
        <SectionCard title="Doanh nghiệp nhỏ và vừa" className="hs-list-card">
          <div className="hs-toolbar">
            <p className="hs-count" aria-live="polite">
              <span className="hs-d-only">
                Hiển thị {from} đến {to} trong tổng số {list.length} kết quả
              </span>
              <span className="hs-m-only">{list.length} doanh nghiệp</span>
            </p>
            <label className="hs-sort hs-d-only">
              <span>Sắp xếp:</span>
              <span className="hs-sort-select">
                <AppSelect<SortKey>
                  aria-label="Sắp xếp"
                  options={SORTS.map(({ value, label }) => ({ value, label }))}
                  value={sort}
                  allowClear={false}
                  onChange={(v) => {
                    setSort(v as SortKey)
                    setPage(1)
                  }}
                />
              </span>
            </label>
            <button type="button" className="hs-msort hs-m-only" onClick={openSheet}>
              <SortAscendingOutlined /> {SORTS.find((s) => s.value === sort)?.short}
            </button>
          </div>

          {pageItems.length ? (
            <ul className="hs-grid">
              {pageItems.map((c) => (
                <li key={c.id}>
                  <CompanyCard company={c} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="hs-empty">Không tìm thấy doanh nghiệp phù hợp.</p>
          )}

          {list.length > PAGE_SIZE && (
            <div className="hs-pager">
              <span className="hs-total">Tổng cộng: {list.length}</span>
              <Pagination
                className="hs-pagination"
                total={list.length}
                current={page}
                pageSize={PAGE_SIZE}
                showSizeChanger={false}
                onChange={(p) => {
                  setPage(p)
                  document.querySelector('.hs-list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              />
            </div>
          )}
        </SectionCard>
      </div>

      {/* ===== Sheet "Bộ lọc tìm kiếm" (điện thoại) ===== */}
      <Drawer
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        placement="bottom"
        size="auto"
        title="Bộ lọc tìm kiếm"
        className="dn-sheet hs-sheet"
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '90vh' },
          body: { padding: '4px 16px 12px' },
        }}
        footer={
          <div className="dn-sheet-actions">
            <AppButton
              variant="primary-outline"
              label="Đặt lại"
              onClick={() => {
                setDraft(EMPTY)
                setDraftSort('az')
              }}
            />
            <AppButton
              variant="danger"
              label={`Xem ${draftCount} kết quả`}
              onClick={() => {
                apply(draft)
                setSort(draftSort)
                setSheetOpen(false)
              }}
            />
          </div>
        }
      >
        <AppInput
          clearable
          label="Tên doanh nghiệp"
          leadingIcon={<SearchOutlined />}
          placeholder="Nhập tên doanh nghiệp"
          value={draft.keyword}
          onChange={(keyword) => setDraft((d) => ({ ...d, keyword }))}
        />
        <AppSelect<string>
          label="Tỉnh/Thành phố"
          placeholder="Chọn tỉnh/thành phố"
          options={provinceOptions}
          value={draft.province}
          onChange={(v) => setProvince((v as string | null) ?? null)}
        />
        <AppSelect<string>
          label="Quận/Huyện"
          placeholder="Chọn quận/huyện"
          options={districtOptions(draft.province)}
          value={draft.district}
          onChange={(v) => setDraft((d) => ({ ...d, district: (v as string | null) ?? null }))}
        />
        <AppSelect<string>
          label="Lĩnh vực ngành nghề"
          placeholder="Chọn lĩnh vực ngành nghề"
          options={sectorOptions}
          value={draft.sector}
          onChange={(v) => setDraft((d) => ({ ...d, sector: (v as string | null) ?? null }))}
        />
        <AppSelect<CompanyType>
          label="Loại hình doanh nghiệp"
          placeholder="Chọn loại hình doanh nghiệp"
          options={typeOptions}
          value={draft.type}
          onChange={(v) => setDraft((d) => ({ ...d, type: (v as CompanyType | null) ?? null }))}
        />
        <fieldset className="hs-fieldset">
          <legend>Sắp xếp theo</legend>
          <div className="hs-sort-pills">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                className={`hs-pill${draftSort === s.value ? ' is-active' : ''}`}
                aria-pressed={draftSort === s.value}
                onClick={() => setDraftSort(s.value)}
              >
                {s.short}
              </button>
            ))}
          </div>
        </fieldset>
      </Drawer>
    </div>
  )
}

/** Thẻ doanh nghiệp: máy tính dạng ô (logo lớn trên, tên dưới); điện thoại dạng hàng (logo trái, tên, mũi tên). */
function CompanyCard({ company: c }: { company: Company }) {
  // ponytail: chưa có màn chi tiết hồ sơ doanh nghiệp trong thiết kế nên thẻ chưa gắn link.
  return (
    <article className="hs-card" title={c.name}>
      <div className="hs-logo-box">
        <span className="hs-logo" style={{ background: c.color }} aria-hidden="true">
          {c.initials}
        </span>
      </div>
      <h3 className="hs-name">{c.name}</h3>
      <RightOutlined className="hs-arrow" aria-hidden />
    </article>
  )
}
