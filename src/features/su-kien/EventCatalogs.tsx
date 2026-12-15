'use client'

/**
 * Cấu hình 3 màn danh mục của Quản lý sự kiện, dùng khung chung CatalogScreen:
 * - OrganizerList: Đơn vị tổ chức (/quan-ly-su-kien/don-vi)
 * - FormatList: Hình thức tổ chức (/quan-ly-su-kien/hinh-thuc)
 * - TagList: Thẻ sự kiện (/quan-ly-su-kien/the), có chọn nhiều để gộp thẻ
 * Cột, trường form, nội dung thẻ mobile theo Figma "Sự kiện · Biên tập viên · Menu con".
 */

import { getFormats, getOrganizers, getTags, ORGANIZER_TYPES, TAG_COLORS } from '@/core/services/event-catalog'
import type { EventFormatItem, EventOrganizer, EventTag } from '@/core/types/event'
import { slugify } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { CatalogScreen } from '@/features/su-kien/CatalogScreen'
import { downloadCsv, EvTag } from '@/features/su-kien/parts'

const toOptions = (list: string[]) => list.map((v) => ({ value: v, label: v }))

export function OrganizerList() {
  return (
    <CatalogScreen<EventOrganizer>
      title="Đơn vị tổ chức"
      unit="đơn vị"
      entity="đơn vị tổ chức"
      icon={<SvgIcon name="building-22" size={22} />}
      initial={getOrganizers()}
      searchPlaceholder="Mã, tên đơn vị, đầu mối liên hệ…"
      searchText={(o) => `${o.code} ${o.name} ${o.contact ?? ''}`}
      filters={[{ key: 'type', label: 'Loại đơn vị', options: toOptions(ORGANIZER_TYPES) }]}
      columns={[
        // Độ rộng cột theo Figma "Bảng · Đơn vị tổ chức".
        { title: 'Mã', dataIndex: 'code', key: 'code', width: 80 },
        { title: 'Tên đơn vị tổ chức', key: 'name', render: (_, o) => <strong>{o.name}</strong> },
        { title: 'Loại đơn vị', dataIndex: 'type', key: 'type', width: 190 },
        { title: 'Đầu mối liên hệ', key: 'contact', width: 240, render: (_, o) => [o.contact, o.phone].filter(Boolean).join(' · ') || '—' },
      ]}
      cardTitle={(o) => `${o.code} · ${o.name}`}
      cardBody={(o) => (
        <p className="ev-mcard-kv">
          <span>Loại đơn vị</span>
          <strong>{o.type}</strong>
        </p>
      )}
      headActions={(items) => (
        <AppButton
          className="ev-desktop-only"
          variant="primary-outline"
          leadingIcon={<SvgIcon name="xls" />}
          label="Kết xuất Excel"
          onClick={() =>
            downloadCsv('don-vi-to-chuc.csv', [
              ['Mã', 'Tên đơn vị', 'Loại đơn vị', 'Đầu mối', 'Điện thoại', 'Số sự kiện', 'Trạng thái'],
              ...items.map((o) => [o.code, o.name, o.type, o.contact ?? '', o.phone ?? '', o.events, o.status === 'active' ? 'Đang sử dụng' : 'Ngừng sử dụng']),
            ])
          }
        />
      )}
      fields={[
        { key: 'code', label: 'Mã đơn vị', required: true, placeholder: 'Nhập mã đơn vị' },
        { key: 'type', label: 'Loại đơn vị', type: 'select', required: true, placeholder: 'Chọn loại đơn vị', options: toOptions(ORGANIZER_TYPES) },
        { key: 'name', label: 'Tên đơn vị tổ chức', required: true, wide: true, placeholder: 'Nhập tên đơn vị tổ chức' },
        { key: 'contact', label: 'Đầu mối liên hệ', placeholder: 'Họ tên, phòng/ban' },
        { key: 'phone', label: 'Số điện thoại', placeholder: 'Nhập số điện thoại' },
        { key: 'email', label: 'Thư điện tử', placeholder: 'Nhập thư điện tử' },
        { key: 'website', label: 'Trang thông tin', placeholder: 'https://' },
        { key: 'address', label: 'Địa chỉ', wide: true, placeholder: 'Nhập địa chỉ' },
        { key: 'note', label: 'Ghi chú', type: 'textarea', placeholder: 'Nhập ghi chú' },
      ]}
    />
  )
}

const REQUIRES = [
  { value: 'location', label: 'Bắt buộc nhập địa điểm' },
  { value: 'link', label: 'Bắt buộc nhập đường dẫn trực tuyến' },
  { value: 'qr', label: 'Check-in bằng QR' },
]
const yesNo = (on: boolean) => <EvTag tone={on ? 'primary' : 'muted'} label={on ? 'Bắt buộc' : 'Không'} dot={false} />

export function FormatList() {
  return (
    <CatalogScreen<EventFormatItem>
      title="Hình thức tổ chức"
      unit="hình thức"
      entity="hình thức tổ chức"
      icon={<SvgIcon name="layers-22" size={22} />}
      initial={getFormats()}
      countInHead
      searchPlaceholder="Mã, tên hình thức…"
      searchText={(f) => `${f.code} ${f.name}`}
      columns={[
        // Độ rộng cột theo Figma "Bảng · Hình thức tổ chức".
        { title: 'Mã', dataIndex: 'code', key: 'code', width: 80 },
        { title: 'Tên hình thức', key: 'name', width: 240, render: (_, f) => <strong>{f.name}</strong> },
        { title: 'Mô tả', dataIndex: 'description', key: 'description' },
        { title: 'Địa điểm', key: 'location', width: 110, align: 'center', render: (_, f) => yesNo(f.requires.includes('location')) },
        { title: 'Đường dẫn trực tuyến', key: 'link', width: 110, align: 'center', render: (_, f) => yesNo(f.requires.includes('link')) },
        { title: 'Thứ tự', dataIndex: 'order', key: 'order', width: 70, align: 'center' },
      ]}
      cardTitle={(f) => `${f.code} · ${f.name}`}
      cardBody={(f) => (
        <>
          <p className="ev-mcard-desc">{f.description}</p>
          <p className="ev-mcard-meta">
            Địa điểm: {f.requires.includes('location') ? 'bắt buộc' : 'không'} · Đường dẫn: {f.requires.includes('link') ? 'bắt buộc' : 'không'}
          </p>
        </>
      )}
      note={
        <>
          Không thể xoá hình thức đang được sử dụng cho sự kiện; chỉ có thể chuyển sang &quot;Ngừng sử dụng&quot;. Hình thức ngừng sử dụng
          không hiển thị khi tạo sự kiện mới.
        </>
      }
      defaults={{ requires: [] }}
      fields={[
        { key: 'code', label: 'Mã hình thức', required: true, placeholder: 'Nhập mã' },
        { key: 'order', label: 'Thứ tự hiển thị', placeholder: 'Nhập số thứ tự' },
        { key: 'name', label: 'Tên hình thức', required: true, wide: true, placeholder: 'Nhập tên hình thức tổ chức' },
        { key: 'description', label: 'Mô tả', type: 'textarea', placeholder: 'Nhập mô tả' },
        { key: 'requires', label: 'Yêu cầu khi tạo sự kiện', type: 'checks', options: REQUIRES },
      ]}
    />
  )
}

const SORTS: { value: string; label: string; compare: (a: EventTag, b: EventTag) => number }[] = [
  { value: 'most', label: 'Nhiều sự kiện nhất', compare: (a, b) => b.events - a.events },
  { value: 'name', label: 'Tên A → Z', compare: (a, b) => a.name.localeCompare(b.name, 'vi') },
]

/** Chip tên thẻ tô theo màu thẻ (Figma cột "Tên thẻ"). */
function TagChip({ tag }: { tag: EventTag }) {
  return (
    <span
      className="ev-tag ev-tag--plain ev-tag--custom"
      style={{ '--tag': TAG_COLORS[tag.color]?.hex, '--tag-bg': TAG_COLORS[tag.color]?.bg } as React.CSSProperties}
    >
      <SvgIcon name="tag-12" size={12} /> {tag.name}
    </span>
  )
}

const swatch = (color: string) => <i className="ev-swatch" style={{ background: TAG_COLORS[color]?.hex }} aria-hidden="true" />

export function TagList() {
  return (
    <CatalogScreen<EventTag>
      title="Thẻ sự kiện"
      unit="thẻ"
      entity="thẻ sự kiện"
      icon={<SvgIcon name="tag-22" size={22} />}
      initial={getTags()}
      countInHead
      mergeable
      formWidth={600}
      searchPlaceholder="Tên thẻ, đường dẫn…"
      searchText={(t) => `${t.name} ${t.slug}`}
      sorts={SORTS}
      columns={[
        { title: 'Tên thẻ', key: 'name', render: (_, t) => <TagChip tag={t} /> },
        { title: 'Đường dẫn (slug)', dataIndex: 'slug', key: 'slug', width: 260 },
        {
          title: 'Màu hiển thị',
          key: 'color',
          width: 150,
          render: (_, t) => (
            <span className="ev-swatch-label">
              {swatch(t.color)} {TAG_COLORS[t.color]?.label}
            </span>
          ),
        },
      ]}
      cardTitle={(t) => (
        <span className="ev-swatch-label">
          {swatch(t.color)} {t.name}
        </span>
      )}
      cardBody={(t) => <p className="ev-mcard-meta">/{t.slug}</p>}
      defaults={{ color: 'blue' }}
      // Slug tự sinh theo tên cho tới khi người dùng tự sửa ô slug (giữ chữ người dùng gõ).
      derive={(d, key, prev) =>
        key === 'name' && (!prev.slug || prev.slug === slugify(prev.name ?? '')) ? { ...d, slug: slugify(d.name ?? '') } : d
      }
      fields={[
        { key: 'name', label: 'Tên thẻ', required: true, wide: true, placeholder: 'Nhập tên thẻ' },
        { key: 'slug', label: 'Đường dẫn (slug)', wide: true, placeholder: 'Tự sinh từ tên thẻ', hint: 'Chữ thường không dấu, số và dấu gạch ngang.' },
        { key: 'color', label: 'Màu hiển thị', type: 'colors', colors: TAG_COLORS },
        { key: 'description', label: 'Mô tả', type: 'textarea', placeholder: 'Nhập mô tả' },
      ]}
    />
  )
}
