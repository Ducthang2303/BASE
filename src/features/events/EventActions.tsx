'use client'

/**
 * Hộp thoại cho 3 thao tác trên một sự kiện, dùng chung giữa danh sách và trang chi tiết:
 * - submit: Gửi duyệt sự kiện (ghi chú cho người phê duyệt) → status pending.
 * - publish: Đăng tải lên Cổng (đăng ngay / hẹn giờ) → status published.
 * - delete: Xoá sự kiện nháp / bị từ chối.
 * Màn hình giữ state `target`, hộp thoại gọi onDone(kind, event) khi người dùng xác nhận.
 * ponytail: chưa gọi API, onDone chỉ cập nhật state ở màn hình; nối API thì gọi trong onDone.
 */

import { useState } from 'react'
import { DeleteOutlined, GlobalOutlined, SendOutlined } from '@ant-design/icons'
import { FORMAT_LABEL, STATUS_META } from '@/core/services/events'
import type { EventItem } from '@/core/types/event'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { Radio } from '@/shared/components/ui/antd'
import { EventBrief, EventDialog } from '@/features/events/EventDialog'

export type EventActionKind = 'submit' | 'publish' | 'delete'
export type EventActionTarget = { kind: EventActionKind; event: EventItem } | null

/** Dòng phụ trong khối tóm tắt: thời gian · hình thức. */
export function eventBriefMeta(ev: EventItem) {
  return [ev.timeText ?? 'Chưa xác định thời gian', FORMAT_LABEL[ev.format]].join(' · ')
}

export function EventActionDialogs({
  target,
  onClose,
  onDone,
}: {
  target: EventActionTarget
  onClose: () => void
  onDone: (kind: EventActionKind, event: EventItem) => void
}) {
  const [note, setNote] = useState('')
  const [when, setWhen] = useState<'now' | 'schedule'>('now')
  const [at, setAt] = useState('')
  const ev = target?.event
  const close = () => {
    // Đóng thì xoá ghi chú / giờ hẹn: lần mở sau là sự kiện khác.
    setNote('')
    setWhen('now')
    setAt('')
    onClose()
  }
  const done = () => {
    if (target) onDone(target.kind, target.event)
    close()
  }

  return (
    <>
      <EventDialog
        open={target?.kind === 'submit'}
        onClose={close}
        icon={<SendOutlined />}
        title="Gửi duyệt sự kiện?"
        description="Sự kiện sẽ được xem xét. Trong thời gian chờ phê duyệt, bạn không thể chỉnh sửa sự kiện."
        confirmLabel="Gửi phê duyệt"
        confirmIcon={<SendOutlined />}
        onConfirm={done}
      >
        {ev && <EventBrief title={ev.title} meta={eventBriefMeta(ev)} />}
        <AppTextarea
          label="Ghi chú gửi người phê duyệt"
          placeholder="Nhập ghi chú (không bắt buộc)"
          rows={3}
          value={note}
          onChange={setNote}
        />
      </EventDialog>

      <EventDialog
        open={target?.kind === 'publish'}
        onClose={close}
        tone="success"
        icon={<GlobalOutlined />}
        title="Đăng tải sự kiện lên Cổng?"
        description={`Sự kiện đã được phê duyệt${ev ? ` ngày ${ev.updatedAt}` : ''}. Sau khi đăng tải, doanh nghiệp có thể tra cứu và đăng ký tham dự.`}
        confirmLabel="Đăng tải"
        confirmIcon={<GlobalOutlined />}
        onConfirm={done}
      >
        {ev && <EventBrief title={ev.title} meta={eventBriefMeta(ev)} />}
        <PublishTime when={when} onWhen={setWhen} at={at} onAt={setAt} label="Thời điểm đăng tải" />
      </EventDialog>

      <EventDialog
        open={target?.kind === 'delete'}
        onClose={close}
        tone="danger"
        icon={<DeleteOutlined />}
        title="Xoá sự kiện?"
        description="Thông tin sự kiện sẽ bị xóa và không thể khôi phục. Bạn chắc chắn muốn xóa sự kiện không?"
        confirmLabel="Xoá sự kiện"
        confirmIcon={<DeleteOutlined />}
        onConfirm={done}
      >
        {ev && <EventBrief title={ev.title} meta={`${STATUS_META[ev.status].label} · cập nhật ${ev.updatedAt}`} />}
      </EventDialog>
    </>
  )
}

/** Chọn "Đăng ngay" / "Hẹn giờ đăng" + ô ngày giờ; dùng cho đăng sự kiện và đăng bài tổng hợp. */
export function PublishTime({
  when,
  onWhen,
  at,
  onAt,
  label,
}: {
  when: 'now' | 'schedule'
  onWhen: (v: 'now' | 'schedule') => void
  at: string
  onAt: (v: string) => void
  label: string
}) {
  return (
    <fieldset className="ev-publish-time">
      <legend>{label}</legend>
      <Radio.Group value={when} onChange={(e) => onWhen(e.target.value)} className="ev-radio-col">
        <Radio value="now">Đăng ngay</Radio>
        <Radio value="schedule">Hẹn giờ đăng</Radio>
      </Radio.Group>
      {/* Ô giờ hẹn chỉ bật khi chọn hẹn giờ: tránh nhập giờ rồi vẫn đăng ngay. */}
      <AppInputDate showTime placeholder="dd/mm/yyyy hh:mm" value={at} onChange={onAt} disabled={when !== 'schedule'} />
    </fieldset>
  )
}
