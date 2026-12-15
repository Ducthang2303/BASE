'use client'

/**
 * Tab "Phản ánh của tôi" (Figma web + điện thoại): tìm kiếm, lọc trạng thái/thời gian, thẻ phản ánh,
 * trả lời của cơ quan + đánh giá, phân trang 3 thẻ/trang. Sửa/Xoá chỉ có khi còn "Chờ tiếp nhận".
 * Lọc phía client trên dữ liệu mẫu; đánh giá chỉ giữ trên trang.
 * Điện thoại: hai ô chọn nằm trong bảng trượt từ đáy, ẩn nút "In", "+ Gửi phản ánh mới" và nhãn "Có kết quả mới".
 */

import { useState } from 'react'
import {
  DeleteOutlined,
  DislikeOutlined,
  EditOutlined,
  EyeOutlined,
  FilterOutlined,
  LikeOutlined,
  PrinterOutlined,
} from '@ant-design/icons'
import { Drawer, Popconfirm } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppModal } from '@/shared/components/ui/AppModal'
import { AppPagination } from '@/shared/components/ui/AppPagination'
import { useSwipeDownClose } from '@/shared/hooks/useSwipeDownClose'
import { AppSearch } from '@/shared/components/ui/AppSearch'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { FEEDBACK_STATUS_LABELS } from '@/core/services/feedback'
import { normalizeText } from '@/core/utils/helpers/slugify'
import type { FeedbackItem, FeedbackStatus } from '@/core/types/feedback'

const PAGE_SIZE = 3

/** Chip lọc nhanh: một trạng thái, hoặc "có kết quả mới". */
type Chip = 'all' | FeedbackStatus | 'new'
const CHIPS: { value: Chip; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: FEEDBACK_STATUS_LABELS.pending },
  { value: 'processing', label: FEEDBACK_STATUS_LABELS.processing },
  { value: 'done', label: FEEDBACK_STATUS_LABELS.done },
  { value: 'rejected', label: FEEDBACK_STATUS_LABELS.rejected },
  { value: 'new', label: 'Có kết quả mới' },
]
const matchesChip = (item: FeedbackItem, chip: Chip) =>
  chip === 'all' || (chip === 'new' ? !!item.isNew : item.status === chip)

const STATUS_OPTIONS = CHIPS.filter((c) => c.value !== 'new' && c.value !== 'all').map((c) => ({
  value: c.value as FeedbackStatus,
  label: c.label,
}))

/** Giá trị là `MM/YYYY`; "older" là trước tháng cũ nhất có trong danh sách chọn. */
const TIME_OPTIONS = [
  { value: '12/2026', label: 'Tháng 12/2026' },
  { value: '11/2026', label: 'Tháng 11/2026' },
  { value: 'older', label: 'Trước tháng 11/2026' },
]
const matchesTime = (date: string, time: string) => {
  const month = date.slice(3)
  if (time !== 'older') return month === time
  return month !== '12/2026' && month !== '11/2026'
}

export function MyFeedbackList({
  items,
  onCreate,
  onEdit,
  onDelete,
}: {
  items: FeedbackItem[]
  onCreate: () => void
  onEdit: (item: FeedbackItem) => void
  onDelete: (code: string) => void
}) {
  const [keyword, setKeyword] = useState('')
  const [chip, setChip] = useState<Chip>('all')
  const [time, setTime] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState<FeedbackItem | null>(null)
  const [rating, setRating] = useState<Record<string, 'up' | 'down'>>({})
  const [sheet, setSheet] = useState(false)
  useSwipeDownClose(sheet, () => setSheet(false), 'fb-sheet')

  const needle = normalizeText(keyword.trim())
  const matched = items.filter(
    (i) =>
      matchesChip(i, chip) &&
      (!time || matchesTime(i.date, time)) &&
      normalizeText(`${i.title} ${i.code}`).includes(needle),
  )
  // Xoá thẻ cuối của trang cuối thì lùi về trang còn dữ liệu.
  const current = Math.min(page, Math.max(1, Math.ceil(matched.length / PAGE_SIZE)))
  const start = (current - 1) * PAGE_SIZE
  const shown = matched.slice(start, start + PAGE_SIZE)

  /** Đổi điều kiện lọc thì về trang 1. */
  const filterBy = <T,>(set: (value: T) => void) => (value: T) => {
    set(value)
    setPage(1)
  }

  const selects = (
    <>
      <AppSelect<FeedbackStatus>
        aria-label="Trạng thái"
        placeholder="Tất cả trạng thái"
        allowClear
        options={STATUS_OPTIONS}
        value={chip === 'all' || chip === 'new' ? null : chip}
        onChange={(v) => filterBy(setChip)((v as FeedbackStatus | null) ?? 'all')}
      />
      <AppSelect<string>
        aria-label="Thời gian gửi"
        placeholder="Thời gian gửi"
        allowClear
        options={TIME_OPTIONS}
        value={time}
        onChange={(v) => filterBy(setTime)((v as string | null) ?? null)}
      />
    </>
  )

  // Figma: máy tính đặt bộ lọc trong khối, điện thoại đặt trên khối → vẽ ở cả hai chỗ, CSS ẩn một bản.
  const filter = (className: string) => (
    <div className={`fb-list-filter ${className}`}>
      <div className="fb-list-search">
        <AppSearch
          aria-label="Tìm phản ánh"
          placeholder="Tìm theo tiêu đề, mã phản ánh"
          value={keyword}
          onChange={filterBy(setKeyword)}
        />
        <button type="button" className="fb-filter-button fb-mobile" aria-label="Bộ lọc" onClick={() => setSheet(true)}>
          <FilterOutlined />
        </button>
        <div className="fb-list-selects fb-web">{selects}</div>
        <AppButton
          variant="primary-outline"
          className="fb-print fb-web"
          leadingIcon={<PrinterOutlined />}
          label="In"
          onClick={() => window.print()}
        />
      </div>
      <div className="fb-chips">
        {CHIPS.map((c) => (
          <button key={c.value} type="button" aria-pressed={chip === c.value} onClick={() => filterBy(setChip)(c.value)}>
            {c.label} ({items.filter((i) => matchesChip(i, c.value)).length})
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <>
      {filter('is-mobile')}

      <SectionCard
        title="Phản ánh, kiến nghị của tôi"
        className="fb-card fb-list-card"
        extra={
          <AppButton variant="danger" className="fb-new fb-web" label="+ Gửi phản ánh mới" onClick={onCreate} />
        }
      >
        {filter('is-web')}

        <ul className="fb-items">
          {shown.map((item) => (
            <li key={item.code}>
              {item.isNew && <span className="fb-new-badge">Có kết quả mới</span>}
              <div className="fb-item-head">
                <h3>{item.title}</h3>
                <span className={`fb-pill is-${item.status}`}>{FEEDBACK_STATUS_LABELS[item.status]}</span>
              </div>
              <p className="fb-item-meta">
                {item.code} · Gửi ngày {item.date}
              </p>
              <p>{item.content}</p>
              {item.reply && (
                <>
                  <div className="fb-reply">
                    <strong>
                      Trả lời của {item.reply.by} · {item.reply.date}
                    </strong>
                    <p>{item.reply.text}</p>
                  </div>
                  <div className="fb-rating">
                    <span>Đánh giá chất lượng xử lý:</span>
                    <button
                      type="button"
                      className="is-up"
                      aria-pressed={rating[item.code] === 'up'}
                      onClick={() => setRating((r) => ({ ...r, [item.code]: 'up' }))}
                    >
                      <LikeOutlined /> Hài lòng
                    </button>
                    <button
                      type="button"
                      className="is-down"
                      aria-pressed={rating[item.code] === 'down'}
                      onClick={() => setRating((r) => ({ ...r, [item.code]: 'down' }))}
                    >
                      <DislikeOutlined /> Chưa hài lòng
                    </button>
                  </div>
                </>
              )}
              <div className="fb-item-actions">
                <AppButton className="is-primary" leadingIcon={<EyeOutlined />} label="Xem chi tiết" onClick={() => setViewing(item)} />
                {item.status === 'pending' && (
                  <>
                    <AppButton variant="primary-outline" leadingIcon={<EditOutlined />} label="Sửa" onClick={() => onEdit(item)} />
                    <Popconfirm title={`Xoá phản ánh ${item.code}?`} okText="Xoá" cancelText="Không" onConfirm={() => onDelete(item.code)}>
                      <AppButton variant="danger-text" className="is-danger" leadingIcon={<DeleteOutlined />} label="Xoá" />
                    </Popconfirm>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="fb-list-footer">
          <span>
            {matched.length
              ? `Hiển thị ${start + 1}–${start + shown.length} trong ${matched.length} phản ánh`
              : 'Không có phản ánh phù hợp'}
          </span>
          {matched.length > PAGE_SIZE && (
            <AppPagination
              total={matched.length}
              pageIndex={current}
              pageSize={PAGE_SIZE}
              showTotal={false}
              showJump={false}
              onChange={(p) => setPage(p)}
            />
          )}
        </div>
      </SectionCard>

      <Drawer
        open={sheet}
        onClose={() => setSheet(false)}
        placement="bottom"
        size="auto"
        title="Bộ lọc"
        closable={{ placement: 'end' }}
        className="fb-sheet"
      >
        <div className="fb-sheet-body">{selects}</div>
      </Drawer>

      <AppModal
        open={viewing !== null}
        title={viewing?.code}
        width={640}
        onCancel={() => setViewing(null)}
        cancelText="Đóng"
      >
        {viewing && (
          <dl className="fb-summary">
            {[
              ['Tiêu đề', viewing.title],
              ['Trạng thái', FEEDBACK_STATUS_LABELS[viewing.status]],
              ['Ngày gửi', viewing.date],
              ['Nội dung', viewing.content],
              ['Trả lời', viewing.reply ? `${viewing.reply.by} (${viewing.reply.date}): ${viewing.reply.text}` : ''],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
        )}
      </AppModal>
    </>
  )
}
