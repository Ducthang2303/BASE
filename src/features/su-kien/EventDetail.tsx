'use client'

/**
 * Màn "Chi tiết sự kiện" (route /quan-ly-su-kien/[id], Figma "SK – Chi tiết sự kiện" các trạng thái).
 * - Thẻ đầu: ảnh bìa, thẻ trạng thái, tiêu đề, thời gian/địa điểm/ban tổ chức, số liệu (khi đã đăng), thanh bước.
 * - Nút ở dải tiêu đề đổi theo trạng thái: nháp/từ chối → Xoá, Cập nhật, Gửi phê duyệt; chờ đăng → Đăng tải;
 *   đã đăng → Xem trên Cổng, In, Kết xuất Excel.
 * - Tab: Thông tin sự kiện / Doanh nghiệp đăng ký – tham dự / Bài tổng hợp (2 tab sau chỉ có khi đã đăng).
 *   Tab đang chọn đọc từ ?tab= để link từ danh sách mở thẳng đúng tab. Điện thoại: Segmented thay Tabs (Figma mobile),
 *   cùng state, CSS chọn cái hiện.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FORMAT_LABEL, PHASE_META, STATUS_META, SUMMARY_META } from '@/core/services/events'
import type { EventItem, EventStatus } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Segmented, Tabs } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { EVENTS_PATH, EventShell } from '@/features/su-kien/EventShell'
import { AgendaTable, CoverPlaceholder, EventSteps, EvTag, HistoryList, InfoGrid } from '@/features/su-kien/parts'
import { EventActionDialogs, type EventActionTarget } from '@/features/su-kien/EventActions'
import { AttendeesTab } from '@/features/su-kien/AttendeesTab'
import { DocList, SummaryTab } from '@/features/su-kien/SummaryTab'

const PRE_STEPS = ['Tạo sự kiện', 'Gửi duyệt', 'Kiểm duyệt nội dung', 'Đăng tải sự kiện']
const POST_STEPS = ['Tạo sự kiện', 'Phê duyệt', 'Đăng tải', 'Diễn ra', 'Bài tổng hợp', 'Đăng bài tổng hợp']
const PRE_CURRENT: Partial<Record<EventStatus, number>> = { draft: 1, rejected: 1, pending: 2, approved: 3 }

/** Thanh bước theo trạng thái: chưa đăng dùng 4 bước duyệt, đã đăng dùng 6 bước vòng đời. */
function stepsOf(e: EventItem) {
  if (e.status in PRE_CURRENT) return { steps: PRE_STEPS, current: PRE_CURRENT[e.status] ?? 0 }
  if (e.status === 'published') return { steps: POST_STEPS, current: 3 }
  const bySummary = { none: 4, draft: 4, pending: 4, approved: 5, published: 6 }
  return { steps: POST_STEPS, current: bySummary[e.summary] }
}

export type EventTab = 'info' | 'attendees' | 'summary'

export function EventDetail({ event: initial, initialTab = 'info' }: { event: EventItem; initialTab?: EventTab }) {
  const { message } = App.useApp()
  const router = useRouter()
  const [event, setEvent] = useState(initial)
  const [tab, setTab] = useState<EventTab>(initialTab)
  const [target, setTarget] = useState<EventActionTarget>(null)
  const live = event.status === 'published' || event.status === 'finished'
  const { steps, current } = stepsOf(event)

  const onDone = (kind: string) => {
    if (kind === 'delete') {
      message.success('Đã xoá sự kiện')
      router.push(EVENTS_PATH)
      return
    }
    const status: EventStatus = kind === 'submit' ? 'pending' : 'published'
    setEvent((e) => ({ ...e, status, phase: status === 'published' ? 'upcoming' : e.phase }))
    message.success(kind === 'submit' ? 'Đã gửi phê duyệt' : 'Đã đăng tải sự kiện lên Cổng')
  }

  const actions =
    event.status === 'draft' || event.status === 'rejected' ? (
      <>
        <AppButton variant="danger-outline" leadingIcon={<SvgIcon name="trash" />} label="Xoá" onClick={() => setTarget({ kind: 'delete', event })} />
        <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="edit" />} label="Cập nhật" href={`${EVENTS_PATH}/${event.id}/sua`} />
        <AppButton
          leadingIcon={<SvgIcon name="send" />}
          label={event.status === 'rejected' ? 'Gửi phê duyệt lại' : 'Gửi phê duyệt'}
          onClick={() => setTarget({ kind: 'submit', event })}
        />
      </>
    ) : event.status === 'approved' ? (
      <AppButton variant="success" leadingIcon={<SvgIcon name="globe" />} label="Đăng tải" onClick={() => setTarget({ kind: 'publish', event })} />
    ) : live ? (
      <>
        <AppButton
          variant="primary-outline"
          leadingIcon={<SvgIcon name="eye" />}
          label="Xem trên Cổng"
          onClick={() => message.info('Trang sự kiện công khai chưa dựng')}
        />
        <AppButton className="ev-desktop-only" variant="primary-outline" leadingIcon={<SvgIcon name="print" />} label="In" onClick={() => window.print()} />
        {/* In / Kết xuất Excel ẩn trên điện thoại (Figma mobile không có), giữ Xem trên Cổng. */}
        <AppButton
          className="ev-desktop-only"
          variant="primary-outline"
          leadingIcon={<SvgIcon name="xls" />}
          label="Kết xuất Excel"
          onClick={() => message.info('Danh sách doanh nghiệp sẽ kết xuất khi có API')}
        />
      </>
    ) : null

  // Phần tử thứ 3 (tuỳ chọn) là class của giá trị: "Đã check-in" tô xanh lá như Figma.
  const stats: [string, React.ReactNode, string?][] = [
    ['Đã đăng ký', event.status === 'finished' ? `${event.registered} DN` : `${event.registeredPeople ?? event.registered}/${event.capacity}`],
    event.status === 'finished'
      ? ['Đã check-in', event.checkedIn !== undefined ? `${event.checkedIn} DN · ${((event.checkedIn / Math.max(event.registered, 1)) * 100).toFixed(1).replace('.', ',')}%` : '—', 'is-success']
      : ['Check-in', event.checkinNote],
    ['Lượt xem', event.views ?? 0],
    ['Bài tổng hợp', event.status === 'finished' ? SUMMARY_META[event.summary].label.replace('Chưa tạo bài', 'Chưa tạo') : 'Sau khi kết thúc'],
  ]

  const registeredLabel = event.status === 'finished' ? 'Doanh nghiệp tham dự' : 'Doanh nghiệp đăng ký'
  const attendeeCount = event.status === 'finished' ? event.registered : (event.registeredPeople ?? event.registered)
  const changeTab = (k: EventTab) => {
    setTab(k)
    // Giữ tab trên URL để tải lại / chia sẻ link vẫn đúng tab, không thêm lịch sử trình duyệt.
    router.replace(`?tab=${k}`, { scroll: false })
  }
  const tabs = [
    { key: 'info', label: 'Thông tin sự kiện' },
    ...(live
      ? [
          { key: 'attendees', label: `${registeredLabel} (${attendeeCount})` },
          {
            key: 'summary',
            label:
              event.status === 'finished' ? (
                'Bài tổng hợp'
              ) : (
                <span className="ev-tab-disabled">
                  Bài tổng hợp <EvTag tone="muted" label="Sau khi kết thúc" dot={false} />
                </span>
              ),
            disabled: event.status !== 'finished',
          },
        ]
      : []),
  ]

  const filled = event.registeredPeople ?? event.registered
  const percent = event.capacity ? Math.round((filled / event.capacity) * 100) : 0

  return (
    <EventShell
      title="Chi tiết sự kiện"
      crumbs={[{ name: 'Quản lý sự kiện', href: EVENTS_PATH }, { name: 'Chi tiết sự kiện' }]}
      actions={actions}
    >
      {/* Chưa đăng: thanh bước nằm trên thẻ sự kiện (Figma "Chi tiết – Từ chối"); đã đăng: nằm trong thẻ. */}
      {!live && <EventSteps steps={steps} current={current} />}
      <section className={`ev-hero-card${live ? '' : ' is-compact'}`}>
        <div className="ev-hero-main">
          <CoverPlaceholder label={live ? undefined : 'Ảnh bìa'} className="ev-hero-cover" />
          <div className="ev-hero-text">
            <div className="ev-hero-tags">
              <EvTag {...STATUS_META[event.status]} />
              {event.status === 'published' && event.phase && <EvTag {...PHASE_META[event.phase]} />}
              <EvTag tone="purple" label={FORMAT_LABEL[event.format]} dot={false} />
            </div>
            <h2 className="ev-hero-title">{event.title}</h2>
            <ul className="ev-hero-meta">
              <li>
                <SvgIcon name="clock-14" size={14} /> {event.timeText ?? 'Chưa xác định thời gian'}
              </li>
              {event.location && (
                <li>
                  <SvgIcon name="pin-14" size={14} /> {event.location}
                </li>
              )}
              <li>
                <SvgIcon name="building-14" size={14} /> {live ? event.organizer : `Ban tổ chức: ${event.organizer}`}
              </li>
            </ul>
          </div>
        </div>
        {live && (
          <dl className="ev-hero-stats">
            {stats.map(([k, v, cls]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={cls}>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {live && <EventSteps steps={steps} current={current} />}
      </section>

      {live && (
        <>
          <Tabs className="ev-tabs ev-desktop-only" activeKey={tab} onChange={(k) => changeTab(k as EventTab)} items={tabs} />
          {/* Điện thoại: tab là Segmented nhãn ngắn (Figma mobile), cùng state nên chỉ CSS chọn bản hiện. */}
          <div className="ev-seg ev-mobile-only">
            <Segmented
              block
              value={tab}
              onChange={(k) => changeTab(k as EventTab)}
              options={[
                { value: 'info', label: 'Thông tin' },
                { value: 'attendees', label: `${event.status === 'finished' ? 'Tham dự' : 'Đăng ký'} (${attendeeCount})` },
                { value: 'summary', label: 'Bài tổng hợp', disabled: event.status !== 'finished' },
              ]}
            />
          </div>
        </>
      )}

      {tab === 'info' && (
        // Chưa đăng (Figma "Chi tiết – Từ chối"): cột bên 380 như form; đã đăng: 340 (mặc định .ev-layout).
        <div className={`ev-layout${live ? '' : ' is-aside-380'}`}>
          <div className="ev-main">
            {/* is-tight: Figma mobile đệm trên thân khối 8px cho khối thông tin / mô tả / tình hình đăng ký. */}
            <SectionCard title="Thông tin sự kiện" className="ev-card is-tight">
              <InfoGrid
                items={[
                  ['Loại sự kiện', event.type],
                  ['Lĩnh vực', event.field],
                  ['Đối tượng', event.audience],
                  ['Đơn vị phối hợp', event.coordinator],
                  ['Số lượng tối đa', event.capacity ? `${event.capacity} người${event.perCompany ? ` · ${event.perCompany} người/DN` : ''}` : ''],
                  ['Hạn đăng ký', event.deadline],
                  ['Check-in QR', event.checkinNote],
                ]}
              />
            </SectionCard>
            <SectionCard title="Mô tả và chương trình" className="ev-card is-tight">
              <p className="ev-desc">{event.description || 'Chưa có mô tả.'}</p>
              <AgendaTable items={event.agenda} />
            </SectionCard>
            {event.documents.length > 0 && (
              <SectionCard title="Tài liệu sự kiện" className="ev-card">
                <DocList docs={event.documents} />
              </SectionCard>
            )}
          </div>
          <aside className="ev-aside">
            {live && event.capacity > 0 && (
              <SectionCard title="Tình hình đăng ký" className="ev-card is-tight">
                <div className="ev-progress-head">
                  <span>
                    {filled}/{event.capacity} chỗ · {event.registered} doanh nghiệp
                  </span>
                  <strong>{percent}%</strong>
                </div>
                <div className="ev-progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${Math.min(percent, 100)}%` }} />
                </div>
                <dl className="ev-kv">
                  <div>
                    <dt>Hạn đăng ký</dt>
                    <dd>{event.deadline}</dd>
                  </div>
                  <div>
                    <dt>Lượt xem trang</dt>
                    <dd>{event.views ?? 0}</dd>
                  </div>
                </dl>
                <AppButton
                  variant="primary-outline"
                  block
                  leadingIcon={<SvgIcon name="users" />}
                  label={`Xem ${registeredLabel.toLowerCase()}`}
                  onClick={() => changeTab('attendees')}
                />
              </SectionCard>
            )}
            <SectionCard title="Lịch sử xử lý" className="ev-card">
              <HistoryList items={event.history} />
            </SectionCard>
          </aside>
        </div>
      )}
      {tab === 'attendees' && live && <AttendeesTab event={event} />}
      {tab === 'summary' && live && (
        <SummaryTab
          event={event}
          onPublished={() =>
            setEvent((e) => ({
              ...e,
              summary: 'published',
              history: [{ action: 'Đăng bài tổng hợp', at: 'Vừa xong', by: 'Biên tập viên', tone: 'success' }, ...e.history],
            }))
          }
        />
      )}

      <EventActionDialogs target={target} onClose={() => setTarget(null)} onDone={onDone} />
    </EventShell>
  )
}
