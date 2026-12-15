'use client'

/**
 * Khung chung cho 3 màn danh mục của Quản lý sự kiện (Đơn vị tổ chức, Hình thức tổ chức, Thẻ sự kiện;
 * Figma "Sự kiện · Biên tập viên · Menu con"). Ba màn giống nhau về bố cục, chỉ khác cột, trường form, thẻ mobile,
 * nên viết một lần ở đây; cấu hình từng màn ở EventCatalogs.tsx.
 * - Máy tính: khối Tìm kiếm, bảng (STT + cột riêng + Trạng thái + Sửa/Xoá), phân trang.
 * - Điện thoại: ô tìm + nút lọc, thẻ có nút ⋮ (bottom sheet Sửa / Xoá), nút "Thêm ..." rộng cuối danh sách.
 * - Thêm / sửa trong hộp thoại (EventPanel); xoá chỉ được khi danh mục chưa gắn sự kiện (quy tắc trong Figma).
 * ponytail: dữ liệu mẫu trong state, lưu / xoá chỉ đổi state; nối API thì gọi trong save() / remove().
 */

import { useMemo, useState } from 'react'
import type { EventCatalogBase } from '@/core/types/event'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { FormField } from '@/shared/components/ui/FormField'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { App, Checkbox, Radio, Table, type TableColumnsType } from '@/shared/components/ui/antd'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EventShell } from '@/features/su-kien/EventShell'
import { EventPanel } from '@/features/su-kien/EventDialog'
import { evPagerItem, EvTag } from '@/features/su-kien/parts'

const PAGE_SIZE = 8

type Option = { value: string; label: string }

/** Một trường trong form thêm / sửa. wide = chiếm cả 2 cột trên máy tính. */
export type CatalogField = {
  key: string
  label: string
  type?: 'text' | 'select' | 'textarea' | 'checks' | 'colors'
  required?: boolean
  wide?: boolean
  placeholder?: string
  hint?: string
  options?: Option[]
  /** type="colors": bảng màu key → hex. */
  colors?: Record<string, { hex: string; label: string }>
}

export type CatalogScreenProps<T extends EventCatalogBase> = {
  /** h1 + mục cuối đường dẫn. */
  title: string
  /** "đơn vị", "hình thức", "thẻ": dùng trong "18 đơn vị", "Thêm mới đơn vị tổ chức"... */
  unit: string
  /** Tên đầy đủ trong tiêu đề hộp thoại / nút thêm, vd "đơn vị tổ chức". */
  entity: string
  icon: React.ReactNode
  initial: T[]
  /** Cột riêng giữa STT và Trạng thái. */
  columns: TableColumnsType<T>
  cardTitle: (t: T) => React.ReactNode
  cardBody: (t: T) => React.ReactNode
  searchText: (t: T) => string
  searchPlaceholder: string
  /** Ô chọn lọc thêm (so khớp t[key] === giá trị chọn). */
  filters?: { key: keyof T & string; label: string; options: Option[] }[]
  sorts?: { value: string; label: string; compare: (a: T, b: T) => number }[]
  fields: CatalogField[]
  /** Giá trị mặc định khi thêm mới (ngoài trạng thái "Đang sử dụng"). */
  defaults?: Partial<T>
  /** Sửa bản nháp sau mỗi lần gõ (vd tự sinh slug từ tên thẻ). */
  derive?: (draft: Partial<T>, changedKey: string, prev: Partial<T>) => Partial<T>
  /** Nút thêm ở dải tiêu đề (Kết xuất Excel...). */
  headActions?: (items: T[]) => React.ReactNode
  /** Chọn nhiều + nút "Gộp thẻ" (chỉ màn Thẻ sự kiện). */
  mergeable?: boolean
  /** Ghi chú dưới bảng (vd quy tắc xoá hình thức). */
  note?: React.ReactNode
  /** Hiện số lượng ở góc phải tiêu đề khối danh sách (Figma Hình thức / Thẻ). */
  countInHead?: boolean
  /** Bề rộng hộp thoại thêm / sửa trên máy tính (Figma: 720, Thẻ sự kiện 600). */
  formWidth?: number
}

const STATUS_OPTIONS: Option[] = [
  { value: 'active', label: 'Đang sử dụng' },
  { value: 'inactive', label: 'Ngừng sử dụng' },
]

export const statusTag = (s: EventCatalogBase['status']) =>
  s === 'active' ? <EvTag tone="success" label="Đang sử dụng" /> : <EvTag tone="muted" label="Ngừng sử dụng" />

export function CatalogScreen<T extends EventCatalogBase>(p: CatalogScreenProps<T>) {
  const { message } = App.useApp()
  const touch = useIsTouch()
  const [items, setItems] = useState<T[]>(p.initial)
  const emptyFilters = { keyword: '', status: null as string | null, sort: p.sorts?.[0]?.value ?? null, extra: {} as Record<string, string | null> }
  const [draftF, setDraftF] = useState(emptyFilters)
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  // Hộp thoại: form (thêm / sửa), xoá, menu ⋮ của thẻ mobile, xác nhận gộp.
  const [form, setForm] = useState<{ id: string | null; draft: Partial<T> } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<T | null>(null)
  const [menuFor, setMenuFor] = useState<T | null>(null)
  const [merging, setMerging] = useState(false)

  const filtered = useMemo(() => {
    const kw = normalizeText(filters.keyword.trim())
    const list = items.filter(
      (t) =>
        (!kw || normalizeText(p.searchText(t)).includes(kw)) &&
        (!filters.status || t.status === filters.status) &&
        Object.entries(filters.extra).every(([k, v]) => !v || String(t[k as keyof T]) === v),
    )
    const sort = p.sorts?.find((s) => s.value === filters.sort)
    return sort ? [...list].sort(sort.compare) : list
  }, [items, filters, p])
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const reset = () => {
    setDraftF(emptyFilters)
    setFilters(emptyFilters)
    setPage(1)
  }

  const openForm = (t?: T) => {
    setErrors({})
    setMenuFor(null)
    setForm({ id: t?.id ?? null, draft: t ? { ...t } : ({ status: 'active', ...p.defaults } as Partial<T>) })
  }
  const setValue = (key: string, value: unknown) =>
    setForm((f) => {
      if (!f) return f
      const draft = { ...f.draft, [key]: value } as Partial<T>
      return { ...f, draft: p.derive ? p.derive(draft, key, f.draft) : draft }
    })
  const save = () => {
    if (!form) return
    const d = form.draft as Record<string, unknown>
    const errs = Object.fromEntries(
      p.fields.filter((f) => f.required && !String(d[f.key] ?? '').trim()).map((f) => [f.key, `Nhập ${f.label.toLowerCase()}`]),
    )
    setErrors(errs)
    if (Object.keys(errs).length) return
    setItems((list) =>
      form.id
        ? list.map((t) => (t.id === form.id ? ({ ...t, ...form.draft } as T) : t))
        : // ponytail: id tạm theo thời gian, server sẽ cấp id thật.
          [{ events: 0, ...form.draft, id: `new-${Date.now()}` } as T, ...list],
    )
    message.success(form.id ? `Đã cập nhật ${p.entity}` : `Đã thêm ${p.entity}`)
    setForm(null)
  }
  const remove = () => {
    if (!toDelete) return
    // Quy tắc Figma: danh mục đã gắn sự kiện chỉ được chuyển "Ngừng sử dụng", không xoá (giữ dữ liệu sự kiện cũ).
    if (toDelete.events > 0) {
      message.error(`"${toDelete.name}" đang gắn với ${toDelete.events} sự kiện, chỉ có thể chuyển sang "Ngừng sử dụng"`)
    } else {
      setItems((list) => list.filter((t) => t.id !== toDelete.id))
      message.success(`Đã xoá ${p.entity}`)
    }
    setToDelete(null)
  }
  const merge = () => {
    // Gộp vào thẻ được chọn đầu tiên: cộng số sự kiện, bỏ các thẻ còn lại.
    const [keepId, ...rest] = selected
    const total = items.filter((t) => selected.includes(t.id)).reduce((n, t) => n + t.events, 0)
    setItems((list) => list.filter((t) => !rest.includes(t.id)).map((t) => (t.id === keepId ? { ...t, events: total } : t)))
    setSelected([])
    setMerging(false)
    message.success(`Đã gộp ${rest.length + 1} ${p.unit}`)
  }

  const iconBtn = (title: string, node: React.ReactNode, onClick: () => void, cls = '') => (
    <AppButton key={title} size="sm" variant="secondary-outline" className={`ev-icon-btn ${cls}`} aria-label={title} title={title} leadingIcon={node} onClick={onClick} />
  )

  // Độ rộng cột theo Figma (STT 52, Số sự kiện 90).
  const columns: TableColumnsType<T> = [
    { title: 'STT', key: 'no', width: 52, align: 'center', render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1 },
    ...p.columns,
    { title: 'Số sự kiện', dataIndex: 'events', key: 'events', width: 90, align: 'center' },
    { title: 'Trạng thái', key: 'status', width: 150, render: (_, t) => statusTag(t.status) },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 100,
      align: 'center',
      render: (_, t) => (
        <div className="ev-row-actions is-center">
          {iconBtn('Sửa', <SvgIcon name="edit" />, () => openForm(t))}
          {iconBtn('Xoá', <SvgIcon name="trash" />, () => setToDelete(t), 'is-danger')}
        </div>
      ),
    },
  ]

  const addLabel = `Thêm ${p.entity}`
  const nFields = 1 + (p.filters?.length ?? 0) + 1 + (p.sorts ? 1 : 0)
  const keep = items.find((t) => t.id === selected[0])

  return (
    <EventShell
      title={p.title}
      subnav
      crumbs={[{ name: 'Quản lý sự kiện', href: '/quan-ly-su-kien' }, { name: p.title }]}
      actions={
        <>
          {p.headActions?.(filtered)}
          {p.mergeable && (
            <AppButton
              className="ev-desktop-only"
              variant="primary-outline"
              leadingIcon={<SvgIcon name="merge" />}
              label={selected.length > 1 ? `Gộp thẻ (${selected.length})` : 'Gộp thẻ'}
              onClick={() => (selected.length > 1 ? setMerging(true) : message.info('Chọn ít nhất 2 thẻ để gộp'))}
            />
          )}
          <AppButton className="ev-desktop-only" leadingIcon={<SvgIcon name="plus" />} label={addLabel} onClick={() => openForm()} />
        </>
      }
    >
      <SectionCard title="Tìm kiếm" className="ev-card ev-search-card">
        <form
          className={`ev-search${showFilters ? ' is-open' : ''}`}
          style={{ '--cols': nFields } as React.CSSProperties}
          onSubmit={(e) => {
            e.preventDefault()
            setFilters(draftF)
            setPage(1)
          }}
        >
          <AppInput
            clearable
            label="Từ khoá"
            type="search"
            leadingIcon={<SvgIcon name="search" />}
            placeholder={p.searchPlaceholder}
            value={draftF.keyword}
            onChange={(v) => setDraftF((d) => ({ ...d, keyword: v }))}
          />
          <AppButton
            className="ev-filter-toggle"
            variant="primary-outline"
            aria-label="Bộ lọc"
            aria-expanded={showFilters}
            leadingIcon={<SvgIcon name="filter" size={20} />}
            onClick={() => setShowFilters((v) => !v)}
          />
          {p.filters?.map((f) => (
            <AppSelect
              key={f.key}
              label={f.label}
              placeholder="Tất cả"
              options={f.options}
              value={draftF.extra[f.key] ?? null}
              onChange={(v) => setDraftF((d) => ({ ...d, extra: { ...d.extra, [f.key]: v as string | null } }))}
            />
          ))}
          <AppSelect
            label="Trạng thái"
            placeholder="Tất cả"
            options={STATUS_OPTIONS}
            value={draftF.status}
            onChange={(v) => setDraftF((d) => ({ ...d, status: v as string | null }))}
          />
          {p.sorts && (
            <AppSelect
              label="Sắp xếp"
              options={p.sorts.map(({ value, label }) => ({ value, label }))}
              value={draftF.sort}
              onChange={(v) => setDraftF((d) => ({ ...d, sort: v as string | null }))}
            />
          )}
          {/* Figma: "Tìm kiếm" đứng trước "Đặt lại". */}
          <div className="ev-search-buttons">
            <AppButton type="submit" leadingIcon={<SvgIcon name="search" />} label="Tìm kiếm" />
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="undo" />} label="Đặt lại" onClick={reset} />
          </div>
        </form>
      </SectionCard>

      <p className="ev-count ev-mobile-only">
        {filtered.length} {p.entity}
      </p>

      <SectionCard
        title={`Danh sách ${p.entity}`}
        className="ev-card ev-list-card"
        extra={p.countInHead ? <span className="ev-card-extra">{filtered.length} {p.unit}</span> : undefined}
      >
        <div className="ev-table">
          <Table<T>
            rowKey="id"
            columns={columns}
            dataSource={pageItems}
            pagination={false}
            // Hàng chẵn nền #fafcfe (Figma).
            rowClassName={(_, i) => (i % 2 ? 'is-alt' : '')}
            // Cảm ứng: tắt hiệu ứng rê chuột, iOS nuốt lần chạm đầu nếu hàng đổi khi "hover" (docs/mobile-app.md).
            rowHoverable={!touch}
            // Figma không có ô "chọn tất cả" ở đầu cột: gộp thẻ là chọn có chủ đích từng thẻ.
            rowSelection={
              p.mergeable ? { selectedRowKeys: selected, hideSelectAll: true, onChange: (keys) => setSelected(keys as string[]) } : undefined
            }
            locale={{ emptyText: `Không có ${p.entity} phù hợp` }}
          />
        </div>

        <ul className="ev-cards">
          {pageItems.map((t) => (
            <li key={t.id} className="ev-mcard">
              <div className="ev-mcard-head">
                <strong className="ev-mcard-title">{p.cardTitle(t)}</strong>
                <button type="button" className="ev-mcard-more" aria-label="Thao tác" onClick={() => setMenuFor(t)}>
                  <SvgIcon name="more" size={20} />
                </button>
              </div>
              {p.cardBody(t)}
              <div className="ev-mcard-foot">
                <span>{t.events} sự kiện</span>
                {statusTag(t.status)}
              </div>
            </li>
          ))}
          {!pageItems.length && <li className="ev-empty">Không có {p.entity} phù hợp</li>}
        </ul>
        {p.note && (
          <p className="ev-note">
            <SvgIcon name="info" size={18} />
            <span>{p.note}</span>
          </p>
        )}

        {/* Figma (Hình thức, 3 dòng): danh sách vừa một trang thì không có chân bảng. */}
        {filtered.length > PAGE_SIZE && (
          <div className="ev-table-foot">
            <span>
              Hiển thị {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} {p.unit}
            </span>
            <AppPagination total={filtered.length} pageIndex={page} pageSize={PAGE_SIZE} showTotal={false} showJump={false} itemRender={evPagerItem} onChange={(n) => setPage(n)} />
          </div>
        )}
      </SectionCard>

      {/* Điện thoại: nút thêm rộng dưới danh sách (Figma mobile), thay nút ở dải tiêu đề. */}
      <div className="ev-mobile-only">
        <AppButton block size="lg" leadingIcon={<SvgIcon name="plus" />} label={addLabel} onClick={() => openForm()} />
      </div>

      <EventPanel
        open={!!form}
        onClose={() => setForm(null)}
        icon={p.icon}
        title={`${form?.id ? 'Cập nhật' : 'Thêm mới'} ${p.entity}`}
        width={p.formWidth}
        footer={
          <>
            <AppButton variant="primary-outline" label="Huỷ" onClick={() => setForm(null)} />
            <AppButton leadingIcon={<SvgIcon name="save" />} label="Lưu" onClick={save} />
          </>
        }
      >
        {form && (
          <div className="ev-form-grid">
            {p.fields.map((f) => (
              <FieldInput key={f.key} field={f} value={(form.draft as Record<string, unknown>)[f.key]} error={errors[f.key]} onChange={(v) => setValue(f.key, v)} />
            ))}
            <div className="is-wide">
              <FormField id="catalog-status" label="Trạng thái">
                <Radio.Group id="catalog-status" value={form.draft.status} onChange={(e) => setValue('status', e.target.value)} options={STATUS_OPTIONS} />
              </FormField>
            </div>
          </div>
        )}
      </EventPanel>

      <EventPanel
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        danger
        icon={<SvgIcon name="trash-22" size={22} />}
        title={`Xoá ${p.entity}`}
        width={520}
        footer={
          <>
            <AppButton variant="primary-outline" label="Huỷ" onClick={() => setToDelete(null)} />
            <AppButton variant="danger" leadingIcon={<SvgIcon name="trash" />} label="Xoá" onClick={remove} />
          </>
        }
      >
        <p className="ev-panel-text">
          Bạn có chắc chắn muốn xoá {p.entity} &quot;{toDelete?.name}&quot; không?
        </p>
        {/* Nội dung lưu ý theo Figma "Xoá đơn vị tổ chức". */}
        <p className="ev-note is-danger">
          <SvgIcon name="info" size={18} />
          <span>
            Chỉ xoá được danh mục chưa gắn với sự kiện nào; danh mục đã dùng chỉ chuyển sang &quot;Ngừng sử dụng&quot;. Áp dụng chung cho Đơn vị
            tổ chức, Hình thức tổ chức, Thẻ sự kiện.
          </span>
        </p>
      </EventPanel>

      <EventPanel
        open={merging}
        onClose={() => setMerging(false)}
        icon={<SvgIcon name="merge" size={22} />}
        title={`Gộp ${selected.length} ${p.unit}`}
        width={520}
        footer={
          <>
            <AppButton variant="primary-outline" label="Huỷ" onClick={() => setMerging(false)} />
            <AppButton leadingIcon={<SvgIcon name="merge" />} label="Gộp" onClick={merge} />
          </>
        }
      >
        <p className="ev-panel-text">
          Các {p.unit} đã chọn sẽ gộp vào &quot;{keep?.name}&quot; (chọn đầu tiên); sự kiện đang gắn được chuyển sang {p.unit} này.
        </p>
      </EventPanel>

      <EventPanel open={!!menuFor} onClose={() => setMenuFor(null)} title={menuFor ? String(menuFor.name) : ''} footer={null}>
        <ul className="ev-sheet-menu">
          <li>
            <button type="button" onClick={() => menuFor && openForm(menuFor)}>
              <SvgIcon name="edit" size={18} /> Sửa <SvgIcon name="chevron-right" />
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setToDelete(menuFor)
                setMenuFor(null)
              }}
            >
              <SvgIcon name="trash" size={18} /> Xoá <SvgIcon name="chevron-right" />
            </button>
          </li>
        </ul>
      </EventPanel>
    </EventShell>
  )
}

/** Vẽ một trường form theo cấu hình; giá trị lưu thẳng vào bản nháp theo key. */
function FieldInput({ field: f, value, error, onChange }: { field: CatalogField; value: unknown; error?: string; onChange: (v: unknown) => void }) {
  const common = { label: f.label, required: f.required, errorMessage: error, placeholder: f.placeholder }
  const cls = f.wide || f.type === 'textarea' || f.type === 'checks' || f.type === 'colors' ? 'is-wide' : undefined
  const id = `catalog-${f.key}`
  switch (f.type) {
    case 'select':
      return (
        <div className={cls}>
          <AppSelect {...common} id={id} options={f.options ?? []} value={(value as string) ?? null} onChange={onChange} />
        </div>
      )
    case 'textarea':
      return (
        <div className={cls}>
          <AppTextarea {...common} id={id} rows={3} value={(value as string) ?? ''} onChange={onChange} />
        </div>
      )
    case 'checks':
      return (
        <div className={cls}>
          <FormField id={id} label={f.label}>
            <Checkbox.Group className="ev-checks" options={f.options} value={(value as string[]) ?? []} onChange={onChange} />
          </FormField>
        </div>
      )
    case 'colors':
      return (
        <div className={cls}>
          <FormField id={id} label={f.label}>
            <div className="ev-swatches" role="radiogroup" id={id}>
              {Object.entries(f.colors ?? {}).map(([k, c]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={value === k}
                  aria-label={c.label}
                  title={c.label}
                  className={value === k ? 'is-active' : undefined}
                  style={{ background: c.hex }}
                  onClick={() => onChange(k)}
                />
              ))}
            </div>
          </FormField>
        </div>
      )
    default:
      return (
        <div className={cls}>
          <AppInput {...common} id={id} value={(value as string) ?? ''} onChange={onChange} />
          {f.hint && <small className="ev-hint">{f.hint}</small>}
        </div>
      )
  }
}
