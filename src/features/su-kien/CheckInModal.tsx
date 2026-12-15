'use client'

/**
 * Check-in sự kiện bằng mã QR cho Người dùng DNNVV (Sự kiện của tôi → "Check-in bằng mã QR").
 * Ba bước, mỗi bước một popup (Figma):
 * - Quét (767:4423): ô sự kiện, khung quét QR, ô "Hoặc nhập mã check-in" + Xác nhận, nút Đóng.
 * - Thành công (767:4461): lời chào doanh nghiệp, bảng Sự kiện / Thời điểm check-in / Mã vé / Người tham dự,
 *   nút "Xem chương trình" (#chuong-trinh trang chi tiết) + "Hoàn tất".
 * - Lỗi (767:4490): lý do, nút "Liên hệ ban tổ chức" (#lien-he) + "Quét lại" (về bước quét, giữ mã đã nhập).
 * Điện thoại (Figma "Quét mã QR check-in", "Check-in thành công/lỗi" mobile): bước quét là màn tối toàn trang
 *   (thẻ sự kiện + mã vé + giờ mở check-in, khung quét, nút tròn "Nhập mã" mở ô nhập); kết quả là popup trên nền
 *   màn "Check-in sự kiện", chữ nút ngắn (Chương trình / Hoàn tất, Liên hệ BTC / Quét lại).
 * ponytail: khung quét là hình minh hoạ, chưa mở camera (cần HTTPS + quyền camera + thư viện đọc QR);
 * check-in bằng mã nhập tay. Kiểm tra mã ở checkInEvent (core/services/event-registrations.ts).
 */

import { useState } from 'react'
import Link from 'next/link'
import {
  CheckOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  QrcodeOutlined,
  ScanOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { AppModal } from '@/shared/components/ui/AppModal'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { EVENT_MODE_LABELS, formatEventTime, type EventItem } from '@/core/services/public-events'
import { CURRENT_COMPANY, CheckInError, checkInEvent, type Registration } from '@/core/services/event-registrations'
import { DateBox } from '@/features/su-kien/EventParts'
import { MobileScreen, useIsMobile } from '@/features/su-kien/MobileScreen'
import { useRegistrations } from '@/features/su-kien/useRegistrations'

type Step = 'scan' | 'success' | 'error'

/** Giờ mở check-in: 1 tiếng trước giờ bắt đầu (Figma "08:00" → "Mở check-in từ 07:00"). */
function openTime(time: string) {
  const [h, m] = time.split('–')[0].trim().split(':').map(Number)
  if (Number.isNaN(h)) return time
  return `${String(Math.max(0, h - 1)).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`
}

export function CheckInModal({ open, event, onClose }: { open: boolean; event: EventItem; onClose: () => void }) {
  const [step, setStep] = useState<Step>('scan')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string>()
  const [failure, setFailure] = useState('')
  const [result, setResult] = useState<Registration>()
  const isMobile = useIsMobile()
  // Điện thoại: ô nhập mã chỉ hiện sau khi bấm "Nhập mã".
  const [manualOpen, setManualOpen] = useState(false)
  const registration = useRegistrations().find((r) => r.slug === event.slug)

  const close = () => {
    setStep('scan')
    onClose()
  }

  const confirm = () => {
    if (!code.trim()) {
      setCodeError('Nhập mã check-in in dưới mã QR tại điểm check-in')
      return
    }
    try {
      setResult(checkInEvent(event, code))
      setStep('success')
    } catch (err) {
      setFailure(err instanceof CheckInError ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.')
      setStep('error')
    }
  }

  const detailHref = `/su-kien/${event.slug}`
  const codeForm = (
    <form
      className="checkin-manual"
      onSubmit={(e) => {
        e.preventDefault()
        confirm()
      }}
    >
      <AppInput
        label="Hoặc nhập mã check-in"
        placeholder="VD: CHK-SK2612-A1"
        value={code}
        onChange={(v) => {
          setCode(v)
          setCodeError(undefined)
        }}
        errorMessage={codeError}
      />
      <AppButton type="submit" leadingIcon={<CheckOutlined />} label="Xác nhận" />
    </form>
  )

  return (
    <>
      {open && isMobile && (
        <MobileScreen title="Check-in sự kiện" onBack={close} tone={step === 'scan' ? 'dark' : 'light'}>
          {step === 'scan' && (
            <div className="m-scan">
              <div className="m-scan-event">
                <strong>{event.title}</strong>
                <span>
                  {registration ? `Mã vé ${registration.ticketCode} · ` : ''}Mở check-in từ {openTime(event.time)}
                </span>
              </div>
              <span className="checkin-frame" aria-hidden="true">
                <QrcodeOutlined />
              </span>
              <p>Đưa mã QR tại điểm check-in vào khung hình</p>
              {manualOpen ? (
                <div className="m-scan-manual">{codeForm}</div>
              ) : (
                <button type="button" className="m-scan-btn" onClick={() => setManualOpen(true)}>
                  <span aria-hidden="true">
                    <EditOutlined />
                  </span>
                  Nhập mã
                </button>
              )}
            </div>
          )}
        </MobileScreen>
      )}
      <AppModal
        open={open && step === 'scan' && !isMobile}
        onCancel={close}
        width={560}
        className="register-modal checkin-modal ev-modal"
        title={
          <span className="register-modal-title">
            <ScanOutlined /> Check-in bằng mã QR
          </span>
        }
        footer={
          <div className="app-modal-actions">
            <AppButton variant="primary-outline" label="Đóng" onClick={close} />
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
        <div className="checkin-scan" aria-hidden="true">
          <span className="checkin-frame">
            <QrcodeOutlined />
          </span>
          <p>Đưa mã QR tại điểm check-in vào khung hình</p>
        </div>
        {codeForm}
        <p className="checkin-hint">
          Hệ thống kiểm tra mã QR thuộc đúng sự kiện, đúng thời gian check-in và tài khoản đã đăng ký tham dự.
        </p>
      </AppModal>

      <AppModal
        open={open && step === 'success'}
        onCancel={close}
        footer={null}
        showHeader={false}
        width={500}
        className="ev-modal"
      >
        {result && (
          <div className="result-modal">
            <span className="result-icon is-success" aria-hidden="true">
              <CheckOutlined />
            </span>
            <h2 className="result-title">Check-in thành công</h2>
            <p className="result-desc">
              {isMobile
                ? `Thông tin tham dự của ${CURRENT_COMPANY.name} đã được ghi nhận.`
                : `Chào mừng ${CURRENT_COMPANY.name} đến với sự kiện. Thông tin tham dự đã được ghi nhận.`}
            </p>
            <dl className="checkin-summary">
              {!isMobile && (
                <div>
                  <dt>Sự kiện</dt>
                  <dd title={event.title}>{event.title}</dd>
                </div>
              )}
              <div>
                <dt>{isMobile ? 'Thời điểm' : 'Thời điểm check-in'}</dt>
                <dd>{result.checkedInAt}</dd>
              </div>
              <div>
                <dt>Mã vé</dt>
                <dd>{result.ticketCode}</dd>
              </div>
              <div>
                <dt>Người tham dự</dt>
                <dd>{result.attendees.length} người</dd>
              </div>
            </dl>
            <div className="result-actions">
              <Link href={`${detailHref}#chuong-trinh`} className="dn-action" onClick={close}>
                {!isMobile && <UnorderedListOutlined />} {isMobile ? 'Chương trình' : 'Xem chương trình'}
              </Link>
              <AppButton leadingIcon={isMobile ? undefined : <CheckOutlined />} label="Hoàn tất" onClick={close} />
            </div>
          </div>
        )}
      </AppModal>

      <AppModal
        open={open && step === 'error'}
        onCancel={close}
        footer={null}
        showHeader={false}
        width={520}
        className="ev-modal"
      >
        <div className="result-modal">
          <span className="result-icon is-error" aria-hidden="true">
            <ExclamationCircleOutlined />
          </span>
          <h2 className="result-title">Check-in không thành công</h2>
          <p className="result-desc">{failure}</p>
          <div className="result-actions">
            <Link href={`${detailHref}#lien-he`} className="dn-action" onClick={close}>
              {!isMobile && <UserOutlined />} {isMobile ? 'Liên hệ BTC' : 'Liên hệ ban tổ chức'}
            </Link>
            <AppButton leadingIcon={<ScanOutlined />} label="Quét lại" onClick={() => setStep('scan')} />
          </div>
        </div>
      </AppModal>
    </>
  )
}
