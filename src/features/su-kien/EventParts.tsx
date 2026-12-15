/**
 * Mảnh giao diện dùng chung cho các màn sự kiện của Người dùng DNNVV (danh sách, chi tiết, Sự kiện của tôi):
 * ô ngày (DateBox), nhãn tròn (EventPill), dãy nhãn trạng thái/hình thức/lĩnh vực (EventTags),
 * dòng lượt xem/thích/chia sẻ (EventStats). HTML thuần, không state → dùng được từ cả Server và Client Component.
 */

import { EyeOutlined, HeartOutlined, ShareAltOutlined } from '@/shared/components/ui/icons'
import {
  EVENT_MODE_LABELS,
  EVENT_STATUS_LABELS,
  type EventItem,
  type EventStatus,
} from '@/core/services/public-events'

export type PillTone = 'blue' | 'green' | 'gray' | 'orange' | 'red' | 'purple' | 'plain'

/** Màu nhãn trạng thái theo Figma: sắp = xanh dương, đang = xanh lá, đã = xám, tạm hoãn = cam. */
export const STATUS_TONE: Record<EventStatus, PillTone> = {
  'sap-dien-ra': 'blue',
  'dang-dien-ra': 'green',
  'da-ket-thuc': 'gray',
  'tam-hoan': 'orange',
}

/** Ô ngày viền xanh: số ngày lớn + "MM/YYYY" (Figma "18 / 12/2026"). */
export function DateBox({ date, small }: { date: string; small?: boolean }) {
  const [d, m, y] = date.split('/')
  return (
    <div className={`event-datebox${small ? ' is-small' : ''}`} aria-hidden="true">
      <strong>{d}</strong>
      <span>
        {m}/{y}
      </span>
    </div>
  )
}

/** Nhãn bo tròn; dot = chấm tròn trước chữ (Figma dùng cho trạng thái). */
export function EventPill({
  tone,
  dot,
  className,
  children,
}: {
  tone: PillTone
  dot?: boolean
  /** Class thêm để CSS ẩn/hiện theo màn (vd nhãn lĩnh vực ẩn ở thẻ danh sách trên điện thoại). */
  className?: string
  children: React.ReactNode
}) {
  return <span className={`event-pill is-${tone}${dot ? ' has-dot' : ''}${className ? ` ${className}` : ''}`}>{children}</span>
}

/**
 * Dãy nhãn: [nổi bật] [trạng thái] [hình thức] [lĩnh vực]; `lead` chèn nhãn đầu (vd "Đã đăng ký" ở Sự kiện của tôi).
 * `compact` (Figma "Sự kiện của tôi"): trạng thái không chấm, bỏ nhãn lĩnh vực.
 */
export function EventTags({
  event,
  lead,
  showFeatured,
  compact,
}: {
  event: EventItem
  lead?: React.ReactNode
  showFeatured?: boolean
  compact?: boolean
}) {
  return (
    <div className="event-tags">
      {lead}
      {showFeatured && event.featured && (
        <EventPill tone="red" dot className="is-featured-tag">
          Sự kiện nổi bật
        </EventPill>
      )}
      <EventPill tone={STATUS_TONE[event.status]} dot={!compact}>
        {EVENT_STATUS_LABELS[event.status]}
      </EventPill>
      <EventPill tone="purple">{EVENT_MODE_LABELS[event.mode]}</EventPill>
      {!compact && event.topic && <EventPill tone="plain" className="is-topic-tag">
          {event.topic}
        </EventPill>}
    </div>
  )
}

/** Lượt xem · thích · chia sẻ; `long` = có chữ ("312 lượt xem") như trang chi tiết. */
export function EventStats({ event, long }: { event: EventItem; long?: boolean }) {
  return (
    <span className="event-stats">
      <span>
        <EyeOutlined /> {event.views}
        {long && ' lượt xem'}
      </span>
      <span>
        <HeartOutlined /> {event.likes}
        {long && ' lượt thích'}
      </span>
      <span>
        <ShareAltOutlined /> {event.shares}
        {long && ' lượt chia sẻ'}
      </span>
    </span>
  )
}
