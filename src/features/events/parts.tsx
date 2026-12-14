'use client'

/**
 * Mảnh giao diện nhỏ dùng lại giữa các màn quản lý sự kiện: thẻ trạng thái, thanh bước, lưới thông tin,
 * lịch sử xử lý, ảnh bìa giữ chỗ, ô tải tệp kéo thả. Chỉ dùng trong features/events.
 */

import { CheckOutlined, CloudUploadOutlined, PictureOutlined } from '@ant-design/icons'
import { Upload } from '@/shared/components/ui/antd'
import type { EventTone } from '@/core/services/events'
import type { EventAgendaItem, EventHistoryItem } from '@/core/types/event'

/** Thẻ bo tròn có chấm màu (Figma "Nhãn · ..."); dot=false cho thẻ hình thức (Trực tiếp/Kết hợp). */
export function EvTag({ tone, label, dot = true }: { tone: EventTone; label: string; dot?: boolean }) {
  return <span className={`ev-tag ev-tag--${tone}${dot ? '' : ' ev-tag--plain'}`}>{label}</span>
}

/**
 * Thanh bước quy trình. Máy tính: các bước nối bằng vạch (bước xong có dấu ✓);
 * điện thoại: "Bước 4/6 · Diễn ra" + dải vạch (Figma mobile), cùng dữ liệu nên không lệch hydrate.
 * @param current chỉ số bước đang làm (0-based); bằng steps.length nghĩa là xong hết.
 */
export function EventSteps({ steps, current }: { steps: string[]; current: number }) {
  const shown = Math.min(current, steps.length - 1)
  return (
    <div className="ev-steps-wrap">
      <ol className="ev-steps">
        {steps.map((s, i) => (
          <li key={s} className={i < current ? 'is-done' : i === current ? 'is-current' : ''}>
            <span className="ev-step-dot">{i < current ? <CheckOutlined /> : i + 1}</span>
            <span className="ev-step-label">{s}</span>
          </li>
        ))}
      </ol>
      <div className="ev-steps-mobile" aria-hidden="true">
        <p>
          Bước {shown + 1}/{steps.length} · {steps[shown]}
        </p>
        <div className="ev-steps-bars">
          {steps.map((s, i) => (
            <span key={s} className={i <= current ? 'is-on' : ''} />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Lưới nhãn – giá trị 2 cột (Figma "Thông tin sự kiện"); giá trị trống thì hiện "—". */
export function InfoGrid({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="ev-info-grid">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Bảng chương trình (Thời gian / Nội dung / Người trình bày); dùng ở chi tiết sự kiện và màn phê duyệt. */
export function AgendaTable({ items }: { items: EventAgendaItem[] }) {
  if (!items.length) return null
  return (
    <table className="ev-agenda">
      <thead>
        <tr>
          <th>Thời gian</th>
          <th>Nội dung</th>
          <th>Người trình bày</th>
        </tr>
      </thead>
      <tbody>
        {items.map((a) => (
          <tr key={a.time}>
            <td>{a.time}</td>
            <td>
              <strong>{a.content}</strong>
            </td>
            <td>{a.speaker}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * Tải CSV (Excel mở được, có BOM để giữ tiếng Việt). Dùng cho nút "Kết xuất Excel".
 * ponytail: CSV thay .xlsx, đổi khi có API kết xuất.
 */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}

/** Dòng thời gian "Lịch sử xử lý": chấm màu theo tone, việc mới nhất ở trên. */
export function HistoryList({ items }: { items: EventHistoryItem[] }) {
  return (
    <ol className="ev-history">
      {items.map((h) => (
        <li key={h.action + h.at} className={`is-${h.tone}`}>
          <strong>{h.action}</strong>
          <span>
            {h.at} · {h.by}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Ảnh bìa giữ chỗ (gradient + icon ảnh) khi sự kiện chưa có ảnh; dữ liệu mẫu chưa có ảnh thật. */
export function CoverPlaceholder({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={`ev-cover${className ? ` ${className}` : ''}`} aria-hidden="true">
      <PictureOutlined />
      {label && <span>{label}</span>}
    </div>
  )
}

/**
 * Ô tải tệp kéo thả viền đứt (Figma "Tải ảnh bìa", "Tài liệu đính kèm").
 * ponytail: chỉ giữ tệp ở trình duyệt (beforeUpload trả false), gửi lên server khi có API tải tệp.
 */
export function UploadBox({
  title,
  hint,
  accept,
  multiple,
}: {
  title: string
  hint: string
  accept?: string
  multiple?: boolean
}) {
  return (
    <Upload.Dragger accept={accept} multiple={multiple} beforeUpload={() => false} className="ev-upload">
      <span className="ev-upload-icon">
        <CloudUploadOutlined />
      </span>
      <strong>{title}</strong>
      <small>{hint}</small>
    </Upload.Dragger>
  )
}
