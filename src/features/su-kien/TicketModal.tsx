'use client'

/**
 * Popup vé tham dự có mã QR (Figma 767:3979 "Đăng ký tham dự thành công").
 * Dùng cho 2 trường hợp: vừa đăng ký xong (success = true: dấu tích + lời nhắn email) và nút "Xem mã QR"
 * ở danh sách / Sự kiện của tôi (success = false).
 * "Tải vé (PDF)": in riêng thẻ vé (CSS body.print-ticket trong globals.css), người dùng chọn "Lưu thành PDF";
 * ponytail: khi backend sinh file PDF vé thì đổi thành link tải.
 * Điện thoại (Figma "Đăng ký thành công · Vé QR" mobile): màn toàn trang MobileScreen thay popup – QR lớn, mã vé,
 * bảng Sự kiện / Thời gian / Địa điểm / Người tham dự, "Thêm vào lịch điện thoại", đáy: Tải vé + Sự kiện của tôi.
 */

import Link from 'next/link'
import { CalendarOutlined, CheckOutlined, DownloadOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { QRCode } from '@/shared/components/ui/antd'
import { AppModal } from '@/shared/components/ui/AppModal'
import { AppButton } from '@/shared/components/ui/AppButton'
import { formatEventTime, type EventItem } from '@/core/services/public-events'
import { CURRENT_COMPANY, type Registration } from '@/core/services/event-registrations'
import { downloadIcs } from '@/core/utils/helpers/calendar'
import { MobileScreen, useIsMobile } from '@/features/su-kien/MobileScreen'

export type TicketModalProps = {
  open: boolean
  onClose: () => void
  event: EventItem
  registration: Registration
  success?: boolean
}

export function TicketModal({ open, onClose, event, registration, success }: TicketModalProps) {
  const printTicket = () => {
    document.body.classList.add('print-ticket')
    window.print()
    document.body.classList.remove('print-ticket')
  }
  const isMobile = useIsMobile()
  const addToCalendar = () => downloadIcs(event, `${window.location.origin}/su-kien/${event.slug}`)

  if (isMobile) {
    if (!open) return null
    return (
      <MobileScreen
        title={success ? 'Đăng ký thành công' : 'Vé tham dự'}
        onBack={onClose}
        footer={
          <>
            <AppButton variant="primary-outline" leadingIcon={<DownloadOutlined />} label="Tải vé" onClick={printTicket} />
            <Link href="/su-kien/cua-toi" className="ticket-mine" onClick={onClose}>
              <UnorderedListOutlined /> Sự kiện của tôi
            </Link>
          </>
        }
      >
        <div className="m-ticket-page">
          {success && (
            <>
              <span className="result-icon is-success" aria-hidden="true">
                <CheckOutlined />
              </span>
              <h2 className="result-title">Đăng ký tham dự thành công</h2>
              <p className="result-desc">Email xác nhận kèm mã QR đã được gửi đến địa chỉ email người tham dự.</p>
            </>
          )}
          {/* ticket-card: để "Tải vé" (in) chỉ in thẻ này như bản máy tính. */}
          <div className="ticket-card m-ticket">
            <QRCode value={`${registration.ticketCode}|${event.slug}`} size={200} bordered={false} color="#0b2e5c" />
            <strong className="m-ticket-code">{registration.ticketCode}</strong>
            <dl className="checkin-summary">
              <div>
                <dt>Sự kiện</dt>
                <dd>{event.title}</dd>
              </div>
              <div>
                <dt>Thời gian</dt>
                <dd>
                  {event.time.split('–')[0].trim()}, {event.date}
                </dd>
              </div>
              <div>
                <dt>Địa điểm</dt>
                <dd>{event.location}</dd>
              </div>
              <div>
                <dt>Người tham dự</dt>
                <dd>{registration.attendees.length} người</dd>
              </div>
            </dl>
            {registration.checkedInAt ? (
              <p className="ticket-checked">Đã check-in lúc {registration.checkedInAt}</p>
            ) : (
              <p className="m-ticket-note">
                Vui lòng đưa mã cho cán bộ hoặc quét mã QR tại điểm check-in khi đến sự kiện.
              </p>
            )}
          </div>
          <AppButton
            variant="primary-outline"
            leadingIcon={<CalendarOutlined />}
            label="Thêm vào lịch điện thoại"
            block
            onClick={addToCalendar}
          />
        </div>
      </MobileScreen>
    )
  }

  return (
    <AppModal open={open} onCancel={onClose} footer={null} width={560} showHeader={!success} title="Vé tham dự" maskClosable className="ev-modal">
      <div className="ticket-modal">
        {success && (
          <>
            <span className="result-icon is-success" aria-hidden="true">
              <CheckOutlined />
            </span>
            <h2 className="result-title">Đăng ký tham dự thành công</h2>
            <p className="result-desc">
              Hệ thống đã gửi email xác nhận kèm mã QR. Vui lòng xuất trình mã QR hoặc quét mã tại điểm check-in khi
              tham dự.
            </p>
          </>
        )}
        <div className="ticket-card">
          <QRCode value={`${registration.ticketCode}|${event.slug}`} size={132} bordered={false} color="#0b2e5c" />
          <div className="ticket-info">
            <strong className="ticket-code">Mã vé: {registration.ticketCode}</strong>
            <h3>{event.title}</h3>
            <p>{formatEventTime(event)}</p>
            <p>
              Người tham dự: {registration.attendees.length} · {CURRENT_COMPANY.name}
            </p>
            {registration.checkedInAt && <p className="ticket-checked">Đã check-in lúc {registration.checkedInAt}</p>}
          </div>
        </div>
        <div className="ticket-actions">
          <AppButton variant="primary-outline" leadingIcon={<DownloadOutlined />} label="Tải vé (PDF)" onClick={printTicket} />
          <AppButton
            variant="primary-outline"
            leadingIcon={<CalendarOutlined />}
            label="Thêm vào lịch"
            onClick={addToCalendar}
          />
          <Link href="/su-kien/cua-toi" className="ticket-mine" onClick={onClose}>
            <UnorderedListOutlined /> Sự kiện của tôi
          </Link>
        </div>
      </div>
    </AppModal>
  )
}
