'use client'

/**
 * Nút đăng ký tham dự gắn với một sự kiện, tự chọn trạng thái theo đăng ký của doanh nghiệp:
 * - Đã đăng ký → "Xem mã QR" (TicketModal).
 * - Còn đăng ký được (canRegister) → "Đăng ký tham dự" → RegisterModal → thành công thì mở TicketModal.
 * - Không đăng ký được → nút khoá với lý do (hideWhenClosed: ẩn hẳn, dùng ở thẻ danh sách).
 * Mỗi nút tự giữ popup của mình nên đặt nhiều nút trên một trang (vd chi tiết có 2 nút) vẫn chạy độc lập.
 */

import { useState } from 'react'
import { QrcodeOutlined } from '@ant-design/icons'
import { AppButton, type AppButtonProps } from '@/shared/components/ui/AppButton'
import { canRegister, type EventItem } from '@/core/services/public-events'
import type { Registration } from '@/core/services/event-registrations'
import { RegisterModal } from '@/features/su-kien/RegisterModal'
import { TicketModal } from '@/features/su-kien/TicketModal'
import { TicketIcon } from '@/features/su-kien/TicketIcon'
import { useRegistrations } from '@/features/su-kien/useRegistrations'

export type EventRegisterButtonProps = {
  event: EventItem
  /** Hôm nay DD/MM/YYYY do server truyền, để HTML server/client giống nhau. */
  today: string
  hideWhenClosed?: boolean
  /** Ẩn nút "Xem mã QR" khi đã đăng ký (nơi khác đã có nút đó). */
  hideTicket?: boolean
  variant?: AppButtonProps['variant']
  size?: AppButtonProps['size']
  block?: boolean
  className?: string
}

export function EventRegisterButton({
  event,
  today,
  hideWhenClosed,
  hideTicket,
  variant = 'primary',
  size = 'md',
  block,
  className,
}: EventRegisterButtonProps) {
  const registrations = useRegistrations()
  const [modal, setModal] = useState<'form' | 'ticket' | 'success' | null>(null)
  const [fresh, setFresh] = useState<Registration | null>(null)
  const registration = fresh ?? registrations.find((r) => r.slug === event.slug)
  const common = { size, block, className }

  let button: React.ReactNode
  if (registration) {
    if (hideTicket) return null
    button = <AppButton {...common} variant={variant} leadingIcon={<QrcodeOutlined />} label={
          // Chữ ngắn "Mã QR" cho thẻ đang diễn ra ở Sự kiện của tôi trên điện thoại (CSS .label-short).
          <>
            <span className="label-long">Xem mã QR</span>
            <span className="label-short">Mã QR</span>
          </>
        }
        onClick={() => setModal('ticket')}
      />
  } else if (canRegister(event, today)) {
    button = <AppButton {...common} variant={variant} leadingIcon={<TicketIcon />} label="Đăng ký tham dự" onClick={() => setModal('form')} />
  } else {
    if (hideWhenClosed) return null
    const reason =
      event.status === 'da-ket-thuc'
        ? 'Sự kiện đã diễn ra'
        : event.status === 'tam-hoan'
          ? 'Sự kiện tạm hoãn'
          : event.registered >= event.capacity
            ? 'Đã hết chỗ'
            : 'Đã hết hạn đăng ký'
    button = <AppButton {...common} variant={variant} leadingIcon={<TicketIcon />} label={reason} disabled />
  }

  return (
    <>
      {button}
      {modal === 'form' && (
        <RegisterModal
          open
          event={event}
          onClose={() => setModal(null)}
          onSuccess={(reg) => {
            setFresh(reg)
            setModal('success')
          }}
        />
      )}
      {registration && (modal === 'ticket' || modal === 'success') && (
        <TicketModal open event={event} registration={registration} success={modal === 'success'} onClose={() => setModal(null)} />
      )}
    </>
  )
}
