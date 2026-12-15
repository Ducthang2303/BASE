'use client'

/**
 * Danh sách Văn bản pháp luật (ảnh "APED_VanBanPhapLuat" web, "Văn bản pháp luật - mobile").
 * - Máy tính: một hàng bộ lọc (ô tìm, Loại văn bản, Lĩnh vực, Thời gian, Cơ quan ban hành, "Tìm kiếm" đỏ);
 *   dòng "Hiển thị x đến y..." + Sắp xếp, "Kết xuất ▾", "In danh sách"; lưới thẻ 2 cột; "Tổng cộng: N" + phân trang.
 * - Điện thoại (≤ 860px): ô tìm, Loại văn bản + Thời gian (có nhãn), "Tìm kiếm" + "Xóa bộ lọc"; ẩn Lĩnh vực,
 *   Cơ quan, Kết xuất, In; thẻ 1 cột có thêm hàng "File đính kèm" / "Xem chi tiết ›".
 * Bộ lọc là bản nháp, chỉ áp dụng khi bấm "Tìm kiếm" (giống Hồ sơ doanh nghiệp).
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRightOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  DownOutlined,
  FileTextOutlined,
  RightOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { Dropdown, Pagination } from 'antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { downloadText } from '@/core/utils/helpers/calendar'
import {
  LEGAL_DOC_AGENCIES,
  LEGAL_DOC_FIELDS,
  LEGAL_DOC_TYPE_LABELS,
  LEGAL_DOCS_PATH,
  toIsoDate,
  type LegalDoc,
  type LegalDocType,
} from '@/core/services/legal-docs'

const PAGE_SIZE = 8

type Filters = {
  keyword: string
  type: LegalDocType | null
  field: string | null
  year: string | null
  agency: string | null
}
const EMPTY: Filters = { keyword: '', type: null, field: null, year: null, agency: null }

type SortKey = 'moi' | 'cu' | 'az'
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'moi', label: 'Mới nhất' },
  { value: 'cu', label: 'Cũ nhất' },
  { value: 'az', label: 'Tên văn bản (A – Z)' },
]

const typeOptions = (Object.keys(LEGAL_DOC_TYPE_LABELS) as LegalDocType[]).map((t) => ({
  value: t,
  label: LEGAL_DOC_TYPE_LABELS[t],
}))
const fieldOptions = LEGAL_DOC_FIELDS.map((f) => ({ value: f, label: f }))
const agencyOptions = LEGAL_DOC_AGENCIES.map((a) => ({ value: a, label: a }))
const yearOf = (d: LegalDoc) => d.issuedAt.slice(-4)

function matches(d: LegalDoc, f: Filters) {
  const kw = normalizeText(f.keyword.trim())
  return (
    (!kw || normalizeText(`${d.title} ${d.number} ${d.summary}`).includes(kw)) &&
    (!f.type || d.type === f.type) &&
    (!f.field || d.field === f.field) &&
    (!f.year || yearOf(d) === f.year) &&
    (!f.agency || d.agency === f.agency)
  )
}

function sortDocs(list: LegalDoc[], sort: SortKey) {
  const copy = [...list]
  if (sort === 'az') return copy.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  const dir = sort === 'moi' ? -1 : 1
  return copy.sort((a, b) => dir * toIsoDate(a.issuedAt).localeCompare(toIsoDate(b.issuedAt)))
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`

export function LegalDocList({ docs }: { docs: LegalDoc[] }) {
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState<SortKey>('moi')
  const [page, setPage] = useState(1)

  const yearOptions = useMemo(
    () => [...new Set(docs.map(yearOf))].sort().reverse().map((y) => ({ value: y, label: `Năm ${y}` })),
    [docs],
  )
  const list = useMemo(() => sortDocs(docs.filter((d) => matches(d, filters)), sort), [docs, filters, sort])
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const from = list.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(page * PAGE_SIZE, list.length)

  const apply = (f: Filters) => {
    setFilters(f)
    setDraft(f)
    setPage(1)
  }

  // ponytail: xuất .csv có BOM (Excel mở đúng tiếng Việt); khi backend có API xuất .xlsx/.pdf thì đổi sang link tải.
  const exportCsv = () => {
    const head = ['Số, ký hiệu', 'Tên văn bản', 'Loại văn bản', 'Cơ quan ban hành', 'Ngày ban hành', 'Ngày có hiệu lực', 'Trích yếu']
    const rows = list.map((d) => [d.number, d.title, LEGAL_DOC_TYPE_LABELS[d.type], d.agency, d.issuedAt, d.effectiveAt, d.summary])
    const csv = [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
    downloadText('van-ban-phap-luat.csv', `﻿${csv}`, 'text/csv;charset=utf-8')
  }

  return (
    <div className="container vb-list-page">
      <form
        className="vb-filter"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <div className="vb-f vb-f-keyword">
          <AppInput
            clearable
            aria-label="Tìm văn bản, quyết định"
            leadingIcon={<SearchOutlined />}
            placeholder="Tìm văn bản, quyết định"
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
        </div>
        <div className="vb-f">
          <span className="vb-f-label" aria-hidden>
            Loại văn bản
          </span>
          <AppSelect<LegalDocType>
            aria-label="Loại văn bản"
            placeholder="Loại văn bản"
            options={typeOptions}
            value={draft.type}
            onChange={(v) => setDraft((d) => ({ ...d, type: (v as LegalDocType | null) ?? null }))}
          />
        </div>
        <div className="vb-f vb-f-desktop">
          <AppSelect<string>
            aria-label="Lĩnh vực"
            placeholder="Lĩnh vực"
            options={fieldOptions}
            value={draft.field}
            onChange={(v) => setDraft((d) => ({ ...d, field: (v as string | null) ?? null }))}
          />
        </div>
        <div className="vb-f">
          <span className="vb-f-label" aria-hidden>
            Thời gian
          </span>
          <AppSelect<string>
            aria-label="Thời gian"
            placeholder="Thời gian"
            options={yearOptions}
            value={draft.year}
            onChange={(v) => setDraft((d) => ({ ...d, year: (v as string | null) ?? null }))}
          />
        </div>
        <div className="vb-f vb-f-desktop vb-f-agency">
          <AppSelect<string>
            aria-label="Cơ quan ban hành"
            placeholder="Cơ quan ban hành"
            options={agencyOptions}
            value={draft.agency}
            onChange={(v) => setDraft((d) => ({ ...d, agency: (v as string | null) ?? null }))}
          />
        </div>
        <div className="vb-filter-actions">
          <AppButton type="submit" variant="danger" leadingIcon={<SearchOutlined />} label="Tìm kiếm" />
          <button type="button" className="vb-clear" onClick={() => apply(EMPTY)}>
            Xóa bộ lọc
          </button>
        </div>
      </form>

      <div className="vb-toolbar">
        <p className="vb-count" aria-live="polite">
          Hiển thị {from} đến {to} trong tổng số {list.length} kết quả
        </p>
        <label className="vb-sort">
          <span>Sắp xếp:</span>
          <span className="vb-sort-select">
            <AppSelect<SortKey>
              aria-label="Sắp xếp"
              options={SORTS}
              value={sort}
              allowClear={false}
              onChange={(v) => {
                setSort(v as SortKey)
                setPage(1)
              }}
            />
          </span>
        </label>
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              { key: 'excel', label: 'Excel (.csv)', onClick: exportCsv },
              { key: 'pdf', label: 'PDF (in / lưu PDF)', onClick: () => window.print() },
            ],
          }}
        >
          <AppButton className="vb-desktop-btn" variant="secondary-outline" label="Kết xuất" trailingIcon={<DownOutlined />} />
        </Dropdown>
        <AppButton className="vb-desktop-btn" variant="secondary-outline" label="In danh sách" onClick={() => window.print()} />
      </div>

      {pageItems.length ? (
        <ul className="vb-grid">
          {pageItems.map((d) => (
            <li key={d.slug}>
              <LegalDocCard doc={d} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="vb-empty">Không tìm thấy văn bản phù hợp.</p>
      )}

      <div className="vb-pager">
        <span className="vb-total">Tổng cộng: {list.length}</span>
        <Pagination
          className="vb-pagination"
          total={list.length}
          current={page}
          pageSize={PAGE_SIZE}
          showSizeChanger={false}
          onChange={(p) => {
            setPage(p)
            document.querySelector('.vb-toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        />
      </div>
    </div>
  )
}

/** Thẻ văn bản: ô icon trái, nhãn loại, tên, số + ngày, trích yếu, "Xem chi tiết". */
function LegalDocCard({ doc: d }: { doc: LegalDoc }) {
  const href = `${LEGAL_DOCS_PATH}/${d.slug}`
  return (
    <article className="vb-card">
      <div className="vb-card-icon" aria-hidden>
        <FileTextOutlined />
      </div>
      <div className="vb-card-body">
        <span className="vb-tag">{LEGAL_DOC_TYPE_LABELS[d.type]}</span>
        <h2 className="vb-card-title">
          <Link href={href}>{d.title}</Link>
        </h2>
        <p className="vb-card-meta">
          <span>
            <FileTextOutlined aria-hidden /> Số: {d.number}
          </span>
          <span>
            <ClockCircleOutlined className="vb-d-only" aria-hidden />
            <CalendarOutlined className="vb-m-only" aria-hidden />
            <span className="vb-d-only">Ngày ban hành: </span>
            <span className="visually-hidden vb-m-sr">Ngày ban hành: </span>
            {d.issuedAt}
          </span>
        </p>
        <div className="vb-card-foot">
          <p className="vb-card-summary">{d.summary}</p>
          {/* Hàng "File đính kèm" chỉ có ở thiết kế mobile: dẫn tới khối Tệp đính kèm của trang chi tiết. */}
          <Link href={`${href}#tep-dinh-kem`} className="vb-card-files vb-m-only">
            <DownloadOutlined aria-hidden /> File đính kèm
          </Link>
          <Link href={href} className="vb-card-more" aria-label={`Xem chi tiết ${d.title}`}>
            Xem chi tiết <ArrowRightOutlined className="vb-d-only" aria-hidden />
            <RightOutlined className="vb-m-only" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  )
}
