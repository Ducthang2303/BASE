'use client'

/**
 * Popup "Đăng ký tham dự sự kiện" (Figma 767:3898) + popup lỗi "Chưa thể đăng ký tham dự" (767:4138).
 * - Thông tin doanh nghiệp lấy từ tài khoản (CURRENT_COMPANY), chỉ đọc.
 * - Người tham dự: 1 → tối đa MAX_ATTENDEES; Họ tên, Email, SĐT bắt buộc.
 * - Bấm "Đăng ký": dữ liệu sai hoặc registerEvent ném lỗi (hết hạn/hết chỗ) → hiện popup lỗi;
 *   "Sửa thông tin" đóng popup lỗi để sửa, "Đóng" đóng cả form. Thành công → onSuccess (cha mở TicketModal).
 */

import { useState } from 'react'
import { CloseOutlined, EditOutlined, ExclamationCircleOutlined, PlusOutlined, SendOutlined } from '@ant-design/icons'
import { Checkbox } from '@/shared/components/ui/antd'
import { AppModal } from '@/shared/components/ui/AppModal'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { EVENT_MODE_LABELS, formatEventTime, type EventItem } from '@/core/services/public-events'
import {
  CURRENT_COMPANY,
  MAX_ATTENDEES,
  RegistrationError,
  registerEvent,
  type Attendee,
  type Registration,
} from '@/core/services/event-registrations'
import { DateBox } from '@/features/su-kien/EventParts'
import { TicketIcon } from '@/features/su-kien/TicketIcon'

type Errors = Partial<Record<`${number}.${keyof Attendee}` | 'consent', string>>

const EMPTY: Attendee = { name: '', position: '', email: '', phone: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Số di động/cố định VN: 0 + 9–10 chữ số (cho phép gõ dấu cách, dấu chấm).
const PHONE_RE = /^0\d{9,10}$/

function validate(attendees: Attendee[], consent: boolean): Errors {
  const errors: Errors = {}
  attendees.forEach((a, i) => {
    if (!a.name.trim()) errors[`${i}.name`] = 'Nhập họ và tên'
    if (!a.email.trim()) errors[`${i}.email`] = 'Nhập email nhận mã QR'
    else if (!EMAIL_RE.test(a.email.trim())) errors[`${i}.email`] = 'Email không hợp lệ'
    if (!a.phone.trim()) errors[`${i}.phone`] = 'Nhập số điện thoại'
    else if (!PHONE_RE.test(a.phone.replace(/[\s.]/g, ''))) errors[`${i}.phone`] = 'Số điện thoại không hợp lệ'
  })
  if (!consent) errors.consent = 'Cần đồng ý để ban tổ chức sử dụng thông tin đăng ký'
  return errors
}

export type RegisterModalProps = {
  open: boolean
  event: EventItem
  onClose: () => void
  onSuccess: (registration: Registration) => void
}

export function RegisterModal({ open, event, onClose, onSuccess }: RegisterModalProps) {
  const [attendees, setAttendees] = useState<Attendee[]>([EMPTY])
  const [note, setNote] = useState('')
  const [remind, setRemind] = useState(false)
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  // Có nội dung = đang mở popup lỗi.
  const [failure, setFailure] = useState('')

  const update = (i: number, key: keyof Attendee, value: string) => {
    setAttendees((list) => list.map((a, j) => (j === i ? { ...a, [key]: value } : a)))
    // Sửa ô nào thì xoá lỗi ô đó, không bắt người dùng bấm Đăng ký lại mới thấy hết đỏ.
    setErrors((e) => ({ ...e, [`${i}.${key}`]: undefined }))
  }

  const submit = () => {
    const found = validate(attendees, consent)
    setErrors(found)
    if (Object.values(found).some(Boolean)) {
      setFailure('Thông tin đăng ký chưa hợp lệ. Vui lòng kiểm tra lại các nội dung.')
      return
    }
    try {
      const reg = registerEvent(event, {
        attendees: attendees.map((a) => ({ ...a, phone: a.phone.replace(/[\s.]/g, '') })),
        note: note.trim() || undefined,
        remind,
      })
      onSuccess(reg)
    } catch (err) {
      setFailure(err instanceof RegistrationError ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.')
    }
  }

  return (
    <>
      <AppModal
        // Figma: popup lỗi thay chỗ biểu mẫu (không chồng lên). State nằm ở component này nên ẩn rồi mở lại vẫn giữ dữ liệu + lỗi.
        open={open && !failure}
        onCancel={onClose}
        width={680}
        className="register-modal ev-modal"
        title={
          <span className="register-modal-title">
            <TicketIcon /> Đăng ký tham dự sự kiện
          </span>
        }
        footer={
          <div className="app-modal-actions">
            <AppButton variant="primary-outline" label="Huỷ" onClick={onClose} />
            <AppButton leadingIcon={<SendOutlined />} label="Đăng ký" onClick={submit} />
          </div>
        }
      >
        <div className="register-event">
          <DateBox date={event.date} small />
          <div>
            <strong>{event.title}</strong>
            <span>
              {formatEventTime(event)} · {EVENT_MODE_LABELS[event.mode]}
            </span>
          </div>
        </div>

        <h3 className="register-group">Thông tin doanh nghiệp (tự động từ tài khoản)</h3>
        <div className="register-grid">
          <AppInput label="Tên doanh nghiệp" value={CURRENT_COMPANY.name} disabled />
          <AppInput label="Mã số thuế" value={CURRENT_COMPANY.taxCode} disabled />
        </div>

        {attendees.map((a, i) => (
          <fieldset key={i} className="register-attendee">
            <legend className="register-group">
              Người tham dự {i + 1}
              {i > 0 && (
                <button
                  type="button"
                  className="register-remove"
                  aria-label={`Bỏ người tham dự ${i + 1}`}
                  onClick={() => setAttendees((list) => list.filter((_, j) => j !== i))}
                >
                  <CloseOutlined />
                </button>
              )}
            </legend>
            <div className="register-grid">
              <AppInput label="Họ và tên" required placeholder="Nhập họ và tên" value={a.name} onChange={(v) => update(i, 'name', v)} errorMessage={errors[`${i}.name`]} />
              <AppInput label="Chức vụ" placeholder="Nhập chức vụ" value={a.position} onChange={(v) => update(i, 'position', v)} />
              <AppInput label="Email" required type="email" placeholder="Nhập email nhận mã QR" value={a.email} onChange={(v) => update(i, 'email', v)} errorMessage={errors[`${i}.email`]} />
              <AppInput label="Số điện thoại" required placeholder="Nhập số điện thoại" inputMode="tel" value={a.phone} onChange={(v) => update(i, 'phone', v)} errorMessage={errors[`${i}.phone`]} />
            </div>
          </fieldset>
        ))}
        {attendees.length < MAX_ATTENDEES && (
          <button type="button" className="register-add" onClick={() => setAttendees((list) => [...list, EMPTY])}>
            <PlusOutlined /> Thêm người tham dự (tối đa {MAX_ATTENDEES} người/doanh nghiệp)
          </button>
        )}

        <AppTextarea
          label="Nội dung quan tâm, câu hỏi gửi ban tổ chức"
          placeholder="Nhập nội dung (không bắt buộc)"
          rows={3}
          value={note}
          onChange={setNote}
        />
        <div className="register-checks">
          <Checkbox checked={remind} onChange={(e) => setRemind(e.target.checked)}>
            Nhận email nhắc lịch trước ngày diễn ra sự kiện
          </Checkbox>
          <Checkbox
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked)
              setErrors((er) => ({ ...er, consent: undefined }))
            }}
          >
            Tôi đồng ý để ban tổ chức sử dụng thông tin đăng ký cho mục đích tổ chức sự kiện
          </Checkbox>
          {errors.consent && (
            <p className="app-field-error" role="alert">
              {errors.consent}
            </p>
          )}
        </div>
      </AppModal>

      <AppModal open={!!failure} onCancel={() => setFailure('')} footer={null} showHeader={false} width={520} className="ev-modal">
        <div className="result-modal">
          <span className="result-icon is-error" aria-hidden="true">
            <ExclamationCircleOutlined />
          </span>
          <h2 className="result-title">Chưa thể đăng ký tham dự</h2>
          <p className="result-desc">{failure}</p>
          <div className="result-actions">
            <AppButton
              variant="primary-outline"
              label="Đóng"
              onClick={() => {
                setFailure('')
                onClose()
              }}
            />
            <AppButton leadingIcon={<EditOutlined />} label="Sửa thông tin" onClick={() => setFailure('')} />
          </div>
        </div>
      </AppModal>
    </>
  )
}
