'use client'

/**
 * Màn xem xét của Kiểm duyệt nội dung (Figma "Sự kiện · Kiểm duyệt nội dung"):
 * - kind="event"   → /phe-duyet-su-kien/[id]: thông tin sự kiện chờ phê duyệt.
 * - kind="summary" → /phe-duyet-su-kien/[id]/tong-hop: bài tổng hợp chờ duyệt (số liệu tham dự, nội dung, ảnh).
 * Cột phải "Kết quả xem xét": danh mục kiểm tra, quyết định, ý kiến, nút Từ chối / Phê duyệt → hộp thoại xác nhận.
 * Điện thoại: nút Từ chối / Phê duyệt chuyển xuống thanh dính đáy (Figma mobile), ô quyết định ẩn vì 2 nút đã nói rõ.
 * Ô "Ý kiến xử lý" và ô lý do/ý kiến trong hộp thoại dùng chung một state: gõ trước ở cột phải thì hộp thoại có sẵn.
 * ponytail: duyệt xong chỉ báo + về danh sách, chưa ghi lại (dữ liệu mẫu); nối API trong finish().
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FORMAT_LABEL, STATUS_META } from '@/core/services/events'
import type { EventItem } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Checkbox, Radio } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { EventShell, REVIEW_PATH } from '@/features/su-kien/EventShell'
import { EventBrief, EventDialog } from '@/features/su-kien/EventDialog'
import { DocList } from '@/features/su-kien/SummaryTab'
import { requestTag } from '@/features/su-kien/ReviewList'
import { AgendaTable, CoverPlaceholder, EvTag, HistoryList, InfoGrid } from '@/features/su-kien/parts'

type Kind = 'event' | 'summary'

/** Danh mục kiểm tra + lý do từ chối thường gặp theo Figma từng loại. */
const CONFIG: Record<Kind, { checks: string[]; reasons: string[] }> = {
  event: {
    checks: [
      'Nội dung chính xác, phù hợp quy định đăng tải',
      'Thời gian, địa điểm hợp lệ, không trùng lịch sự kiện khác',
      'Hình ảnh, tài liệu đính kèm phù hợp',
      'Cấu hình đăng ký, check-in đầy đủ',
    ],
    reasons: ['Thiếu thông tin', 'Trùng lịch', 'Nội dung chưa phù hợp', 'Hình ảnh chưa đạt'],
  },
  summary: {
    checks: [
      'Số liệu tham dự khớp danh sách check-in',
      'Nội dung tổng hợp chính xác, không lộ thông tin cá nhân',
      'Hình ảnh, tài liệu phù hợp để công bố',
    ],
    reasons: ['Thiếu số liệu tham dự', 'Lộ thông tin cá nhân', 'Nội dung chưa chính xác', 'Hình ảnh chưa đạt'],
  },
}

export function ReviewDetail({ event, kind }: { event: EventItem; kind: Kind }) {
  const { message } = App.useApp()
  const router = useRouter()
  const touch = useIsTouch()
  const { checks, reasons } = CONFIG[kind]
  const [checked, setChecked] = useState<string[]>(checks)
  const [decision, setDecision] = useState<'approve' | 'reject'>('approve')
  const [note, setNote] = useState('')
  const [dialog, setDialog] = useState<'approve' | 'reject' | null>(null)
  const [error, setError] = useState('')
  const req = event.review!
  const post = event.summaryPost
  const isEvent = kind === 'event'
  const backHref = isEvent ? REVIEW_PATH : `${REVIEW_PATH}?tab=summaries`
  const brief = isEvent
    ? { title: event.title, meta: `${event.timeText ?? ''} · Người gửi: ${req.by}` }
    : { title: post!.title, meta: `Sự kiện: ${event.title} · Người gửi: ${req.by}` }

  const openApprove = () => {
    setDecision('approve')
    // Phê duyệt khi chưa kiểm đủ danh mục dễ duyệt nhầm: bắt đánh dấu hết trước.
    if (checked.length < checks.length) return message.warning('Đánh dấu đủ danh mục kiểm tra trước khi phê duyệt')
    setDialog('approve')
  }
  const openReject = () => {
    setDecision('reject')
    setDialog('reject')
  }
  const close = () => {
    setDialog(null)
    setError('')
  }
  const finish = (approved: boolean) => {
    if (!approved && !note.trim()) return setError('Nhập lý do từ chối để biên tập viên sửa')
    message.success(
      approved
        ? isEvent
          ? 'Đã phê duyệt sự kiện'
          : 'Đã phê duyệt bài tổng hợp'
        : isEvent
          ? 'Đã từ chối, sự kiện được trả về biên tập viên'
          : 'Đã từ chối, bài tổng hợp được trả về biên tập viên',
    )
    router.push(backHref)
  }

  const decide = (
    <>
      {/* x-16 / check: bản vẽ 16px nét 2 (x.svg trong public/icons là bản 20px, thu nhỏ sẽ mảnh nét). */}
      <AppButton variant="danger-outline" block leadingIcon={<SvgIcon name="x-16" />} label="Từ chối" onClick={openReject} />
      <AppButton variant="success" block leadingIcon={<SvgIcon name="check" />} label="Phê duyệt" onClick={openApprove} />
    </>
  )

  const ratio = event.checkedIn !== undefined && event.registered ? ((event.checkedIn / event.registered) * 100).toFixed(1).replace('.', ',') : '—'
  const [day, ...monthYear] = (event.startDate ?? '').split('/')

  return (
    <EventShell
      title={isEvent ? 'Phê duyệt sự kiện' : 'Xem xét bài tổng hợp sự kiện'}
      crumbs={[{ name: 'Phê duyệt sự kiện', href: backHref }, ...(isEvent ? [] : [{ name: 'Xem xét bài tổng hợp' }])]}
      backHref={backHref}
      actions={<AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="chevron-left" />} label="Quay lại danh sách" href={backHref} />}
    >
      {/* is-review: cột bên 400 (Figma màn xem xét), ảnh bìa xanh lá; điện thoại đổi thứ tự khối, xem globals.css. */}
      <div className="ev-layout is-review">
        <div className="ev-main">
          {/* Hạn xử lý chỉ có ở bản điện thoại của Figma; máy tính xem trong danh sách. */}
          {/* Figma mobile: icon 18 bên trái, tiêu đề và dòng người gửi xếp cột cách 3px. */}
          <p className={`ev-due ev-mobile-only${req.overdue ? ' is-danger' : ''}`}>
            <SvgIcon name="clock-18" size={18} />
            <span>
              <strong>{req.overdue ? `Quá hạn ${req.overdue} ngày (hạn ${req.due})` : `Hạn xử lý ${req.due}`}</strong>
              <span>
                Người gửi: {req.by} · {req.at}
              </span>
            </span>
          </p>

          {isEvent ? (
            <>
              <section className="ev-hero-card is-compact is-review">
                <div className="ev-hero-main">
                  <CoverPlaceholder label="Ảnh bìa" className="ev-hero-cover" />
                  <div className="ev-hero-text">
                    <div className="ev-hero-tags">
                      <EvTag {...STATUS_META[event.status]} />
                      {/* Figma mobile chỉ có trạng thái + hình thức. */}
                      <span className="ev-desktop-only">{requestTag(event, 'events')}</span>
                      <EvTag tone="purple" label={FORMAT_LABEL[event.format]} dot={false} />
                    </div>
                    <h2 className="ev-hero-title">{event.title}</h2>
                    {/* Điện thoại (Figma mobile): khung thông tin có sức chứa + check-in thay ban tổ chức / người gửi
                        (người gửi đã nằm trong khung hạn xử lý). */}
                    <ul className="ev-hero-meta">
                      <li>
                        <SvgIcon name="clock-14" size={14} /> {event.timeText ?? 'Chưa xác định thời gian'}
                      </li>
                      {event.location && (
                        <li>
                          <SvgIcon name="pin-14" size={14} /> {event.location}
                        </li>
                      )}
                      <li className="ev-desktop-only">
                        <SvgIcon name="building-14" size={14} /> Ban tổ chức: {event.organizer}
                      </li>
                      <li className="ev-desktop-only">
                        <SvgIcon name="user-14" size={14} /> Người gửi: {req.by} · {req.at}
                      </li>
                      {event.capacity > 0 && (
                        <li className="ev-mobile-only">
                          <SvgIcon name="users-14" size={14} /> Tối đa {event.capacity} người{event.deadline ? ` · Hạn đăng ký ${event.deadline}` : ''}
                        </li>
                      )}
                      {event.checkinNote && (
                        <li className="ev-mobile-only">
                          <SvgIcon name="qr-14" size={14} /> Check-in QR: {event.checkinNote}
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </section>
              <SectionCard title="Thông tin sự kiện" className="ev-card">
                <InfoGrid
                  items={[
                    ['Loại sự kiện', event.type],
                    ['Lĩnh vực', event.field],
                    ['Đối tượng', event.audience],
                    ['Số lượng tối đa', event.capacity ? `${event.capacity} người` : ''],
                    ['Hạn đăng ký', event.deadline],
                    ['Check-in QR', event.checkinNote],
                  ]}
                />
              </SectionCard>
              <SectionCard title="Nội dung chi tiết" className="ev-card">
                <p className="ev-desc">{event.description || 'Chưa có mô tả.'}</p>
                <AgendaTable items={event.agenda} />
              </SectionCard>
              {event.documents.length > 0 && (
                <SectionCard title="Tài liệu đính kèm" className="ev-card">
                  <DocList docs={event.documents} />
                </SectionCard>
              )}
            </>
          ) : (
            <>
              <div className="ev-sum-head">
                <span className="ev-date-badge">
                  <strong>{day}</strong>
                  <span>{monthYear.join('/')}</span>
                </span>
                <div>
                  <EvTag tone="warning" label="Bài tổng hợp · Chờ duyệt" />
                  <h2 className="ev-review-title">{event.title}</h2>
                  <p className="ev-mcard-meta">
                    <SvgIcon name="user-14" size={14} /> Người gửi: {req.by} · {req.at}
                  </p>
                </div>
              </div>
              <SectionCard title="Kết quả tham dự" className="ev-card">
                <div className="ev-mini-stats is-5">
                  <div>
                    <strong>{event.registered}</strong>
                    <span>DN đăng ký</span>
                  </div>
                  <div className="is-success">
                    <strong>{event.checkedIn ?? '—'}</strong>
                    <span>DN tham dự</span>
                  </div>
                  <div className="is-success">
                    <strong>{ratio}%</strong>
                    <span>Tỷ lệ</span>
                  </div>
                  <div className="is-primary">
                    <strong>{event.questions ?? 0}</strong>
                    <span>Câu hỏi giải đáp</span>
                  </div>
                  <div className="is-warning">
                    <strong>{event.petitions ?? 0}</strong>
                    <span>Kiến nghị</span>
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Nội dung tổng hợp" className="ev-card">
                <h3 className="ev-review-post-title">{post!.title}</h3>
                <ul className="ev-review-bullets">
                  <li>{post!.lead}</li>
                  {post!.sections.flatMap((s) => [...(s.paragraphs ?? []), ...(s.bullets ?? [])]).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </SectionCard>
              <SectionCard
                title="Hình ảnh và tài liệu"
                className="ev-card"
                extra={<span className="ev-muted">{post!.photos ?? 0} ảnh · {post!.documents.length} tệp</span>}
              >
                <div className="ev-gallery">
                  {[1, 2, 3, 4].map((i) => (
                    <CoverPlaceholder key={i} className={`ev-gallery-item is-${i}`} />
                  ))}
                </div>
                <DocList docs={post!.documents} />
              </SectionCard>
            </>
          )}
        </div>

        <aside className="ev-aside">
          <SectionCard title="Kết quả xem xét" className="ev-card">
            <fieldset className="ev-review-group">
              <legend>Danh mục kiểm tra nội dung</legend>
              <Checkbox.Group className="ev-radio-col" options={checks} value={checked} onChange={(v) => setChecked(v as string[])} />
            </fieldset>
            <fieldset className="ev-review-group ev-desktop-only">
              <legend>Quyết định</legend>
              {/* Chọn quyết định mở luôn hộp thoại tương ứng, như bấm nút bên dưới. */}
              <Radio.Group
                className="ev-radio-col"
                value={decision}
                onChange={(e) => (e.target.value === 'approve' ? openApprove() : openReject())}
              >
                <Radio value="approve">Phê duyệt</Radio>
                <Radio value="reject">Từ chối, trả lại biên tập viên</Radio>
              </Radio.Group>
            </fieldset>
            {/* Chiều cao ô theo Figma (96 máy tính, 80 điện thoại) đặt ở CSS .ev-aside textarea. */}
            <AppTextarea label="Ý kiến xử lý" placeholder="Bắt buộc khi từ chối; hiển thị cho biên tập viên" rows={3} value={note} onChange={setNote} />
            <div className="ev-dialog-actions ev-desktop-only">{decide}</div>
          </SectionCard>
          <SectionCard title="Lịch sử xử lý" className="ev-card">
            <HistoryList items={event.history} />
          </SectionCard>
        </aside>
      </div>

      <div className="ev-bottom-bar ev-mobile-only">
        <div className="ev-bottom-actions">{decide}</div>
      </div>

      <EventDialog
        open={dialog === 'approve'}
        onClose={close}
        tone="success"
        icon={<SvgIcon name="check-30" size={30} />}
        title={isEvent ? 'Xác nhận phê duyệt sự kiện?' : 'Phê duyệt bài tổng hợp'}
        description={
          isEvent
            ? 'Sau khi phê duyệt, biên tập viên được phép đăng tải sự kiện lên Cổng thông tin doanh nghiệp.'
            : 'Sau khi phê duyệt, biên tập viên được phép đăng bài tổng hợp lên Cổng thông tin doanh nghiệp.'
        }
        cancelLabel="Quay lại"
        confirmLabel="Phê duyệt"
        confirmIcon={<SvgIcon name="check" />}
        onConfirm={() => finish(true)}
      >
        {/* Sheet điện thoại (Figma mobile) không có khối tóm tắt: trang phía sau đã là đối tượng đang xem. */}
        {!touch && <EventBrief {...brief} />}
        <AppTextarea label="Ý kiến (không bắt buộc)" placeholder="Nhập ý kiến gửi biên tập viên" rows={3} value={note} onChange={setNote} />
      </EventDialog>

      <EventDialog
        open={dialog === 'reject'}
        onClose={close}
        tone="danger"
        icon={<SvgIcon name="x-30" size={30} />}
        width={560}
        title={isEvent ? 'Từ chối phê duyệt sự kiện?' : 'Từ chối bài tổng hợp'}
        description={
          isEvent
            ? 'Sự kiện được trả về biên tập viên để chỉnh sửa, hoàn thiện và gửi phê duyệt lại.'
            : 'Bài tổng hợp được trả về biên tập viên để chỉnh sửa, hoàn thiện và gửi duyệt lại.'
        }
        cancelLabel="Quay lại"
        confirmLabel="Từ chối"
        confirmIcon={<SvgIcon name="x-16" />}
        onConfirm={() => finish(false)}
      >
        {!touch && <EventBrief {...brief} />}
        <div className="ev-review-group">
          <span className="ev-review-label">Lý do thường gặp</span>
          <div className="ev-chips is-wrap">
            {reasons.map((r) => (
              <button
                key={r}
                type="button"
                className={`ev-chip${note.includes(r) ? ' is-picked' : ''}`}
                // Bấm lý do thì nối vào ô lý do (không thay), người duyệt vẫn ghi thêm chi tiết.
                onClick={() => {
                  if (!note.includes(r)) setNote((n) => (n.trim() ? `${n.trim()}; ${r}` : r))
                  setError('')
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <AppTextarea
          label="Lý do từ chối"
          required
          placeholder={isEvent ? 'Nhập lý do cụ thể để biên tập viên chỉnh sửa' : 'Nhập lý do cụ thể để biên tập viên sửa bài'}
          rows={3}
          value={note}
          errorMessage={error}
          onChange={(v) => {
            setNote(v)
            setError('')
          }}
        />
      </EventDialog>
    </EventShell>
  )
}
