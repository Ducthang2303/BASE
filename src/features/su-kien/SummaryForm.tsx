'use client'

/**
 * Màn "Soạn bài tổng hợp sự kiện" (route /quan-ly-su-kien/[id]/tong-hop, Figma "SK – Soạn bài tổng hợp").
 * - Đầu trang: ô ngày + thẻ trạng thái + tên sự kiện; số liệu tham dự lấy tự động từ danh sách tham dự.
 * - Cột trái: Nội dung tổng hợp, Hỏi đáp – kiến nghị, Hình ảnh và tài liệu; cột phải: Xuất bản, Quy trình.
 * - Gửi phê duyệt: kiểm tra tiêu đề / tóm tắt / nội dung; thiếu → "Dữ liệu chưa hợp lệ",
 *   đủ → "Gửi duyệt bài tổng hợp" (chọn người duyệt + ghi chú).
 * ponytail: chưa có API; gửi / lưu nháp chỉ báo thành công rồi về chi tiết sự kiện.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { STATUS_META } from '@/core/services/events'
import type { EventItem } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Radio, Switch } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { EVENTS_PATH, EventShell } from '@/features/su-kien/EventShell'
import { EventBrief, EventDialog } from '@/features/su-kien/EventDialog'
import { EventSteps, EvTag, UploadBox } from '@/features/su-kien/parts'

const FLOW = [
  { title: 'B13 · Soạn bài tổng hợp sự kiện', who: 'Biên tập viên — đang thực hiện' },
  { title: 'B14 · Gửi phê duyệt', who: 'Biên tập viên' },
  { title: 'Phê duyệt thông tin tổng hợp', who: 'Kiểm duyệt nội dung / Quản trị hệ thống' },
  { title: 'B17 · Đăng tải kết quả lên Cổng', who: 'Biên tập viên' },
]

export function SummaryForm({ event }: { event: EventItem }) {
  const { message } = App.useApp()
  const router = useRouter()
  const back = `${EVENTS_PATH}/${event.id}`
  const [v, setV] = useState({ title: '', lead: '', content: '', questions: '', petitions: '', score: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v, string>>>({})
  const [showList, setShowList] = useState(false)
  const [dialog, setDialog] = useState<'invalid' | 'submit' | null>(null)
  const [reviewer, setReviewer] = useState('content')
  const [note, setNote] = useState('')
  const set = (k: keyof typeof v, val: string) => {
    setV((s) => ({ ...s, [k]: val }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const num = (k: keyof typeof v) => (val: string) => set(k, val.replace(/[^\d,]/g, ''))

  const submit = () => {
    const next: typeof errors = {}
    for (const k of ['title', 'lead', 'content'] as const) if (!v[k].trim()) next[k] = 'Vui lòng nhập thông tin'
    setErrors(next)
    setDialog(Object.keys(next).length ? 'invalid' : 'submit')
  }
  const saveDraft = () => {
    message.success('Đã lưu nháp bài tổng hợp')
    router.push(`${back}?tab=summary`)
  }

  const registered = event.registered
  const checked = event.checkedIn ?? 0
  const [day, month, year] = (event.startDate ?? '').split('/')

  return (
    <EventShell
      title="Soạn bài tổng hợp sự kiện"
      crumbs={[{ name: 'Quản lý sự kiện', href: EVENTS_PATH }, { name: 'Tổng hợp thông tin' }]}
      backHref={back}
    >
      {/* Figma mobile không có thanh bước ở màn này: chỉ hiện trên máy tính. */}
      <div className="ev-desktop-only">
        <EventSteps steps={['Tổng hợp thông tin', 'Gửi phê duyệt', 'Kiểm duyệt nội dung phê duyệt', 'Đăng tải kết quả lên Cổng']} current={0} />
      </div>

      <section className="ev-sum-head">
        {day && (
          <div className="ev-date-badge" aria-hidden="true">
            <strong>{day}</strong>
            <span>
              {month}/{year}
            </span>
          </div>
        )}
        <div>
          <div className="ev-hero-tags">
            <EvTag {...STATUS_META[event.status]} />
            <EvTag tone="muted" label="Bài tổng hợp: Nháp" dot={false} />
          </div>
          <h2 className="ev-hero-title">{event.title}</h2>
          <p className="ev-sum-time">
            <SvgIcon name="clock-14" size={14} />
            {event.timeText}
          </p>
        </div>
      </section>

      <div className="ev-layout ev-form">
        <div className="ev-main">
          {/* ev-sum-stats: điện thoại bỏ khung khối, chỉ còn lưới 2×2 ô số liệu (Figma mobile). */}
          <SectionCard
            title="Kết quả tham dự (tự động từ danh sách tham dự)"
            className="ev-card ev-sum-stats"
            extra={
              <AppButton
                size="sm"
                variant="primary-outline"
                // Figma: nút cao 32 nhưng đệm ngang 16 (khác nút sm trong bảng), icon undo.
                className="ev-btn-px16"
                leadingIcon={<SvgIcon name="undo" />}
                label="Cập nhật số liệu"
                onClick={() => message.success('Đã cập nhật số liệu từ danh sách tham dự')}
              />
            }
          >
            <div className="ev-mini-stats is-4">
              <div>
                <strong>{registered}</strong>
                <span>DN đăng ký</span>
              </div>
              <div className="is-success">
                <strong>{checked}</strong>
                <span>DN tham dự</span>
              </div>
              <div className="is-success">
                <strong>{event.checkedInPeople ?? '—'}</strong>
                <span>Người tham dự</span>
              </div>
              <div className="is-success">
                <strong>{((checked / Math.max(registered, 1)) * 100).toFixed(1).replace('.', ',')}%</strong>
                <span>Tỷ lệ tham dự</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Nội dung tổng hợp" className="ev-card" bodyClassName="ev-fields">
            <AppInput label="Tiêu đề kết quả" required placeholder="Nhập tiêu đề hiển thị trên Cổng" value={v.title} onChange={(x) => set('title', x)} errorMessage={errors.title} />
            {/* Figma: ô cao 72, không bộ đếm ký tự (maxLength vẫn chặn quá 300); chiều cao đặt ở CSS .ev-ta-72. */}
            <AppTextarea className="ev-ta-72" label="Tóm tắt" required rows={3} maxLength={300} placeholder="Tối đa 300 ký tự" value={v.lead} onChange={(x) => set('lead', x)} errorMessage={errors.lead} />
            {/* ponytail: ô văn bản thường thay trình soạn thảo định dạng, giống form sự kiện. */}
            <AppTextarea
              label="Nội dung chi tiết, kết quả tổ chức"
              required
              rows={8}
              maxLength={20000}
              placeholder="Nhập kết quả chính, nội dung đã giải đáp, cam kết của cơ quan, kiến nghị chuyển xử lý…"
              value={v.content}
              onChange={(x) => set('content', x)}
              errorMessage={errors.content}
            />
          </SectionCard>

          <SectionCard title="Hỏi đáp, kiến nghị tại sự kiện" className="ev-card">
            <div className="ev-grid-3">
              <AppInput label="Số câu hỏi đã giải đáp" type="unit" unitInside unit="câu" inputMode="numeric" placeholder="Nhập số" value={v.questions} onChange={num('questions')} />
              <AppInput label="Số kiến nghị chuyển xử lý" type="unit" unitInside unit="kiến nghị" inputMode="numeric" placeholder="Nhập số" value={v.petitions} onChange={num('petitions')} />
              <AppInput label="Điểm hài lòng trung bình" type="unit" unitInside unit="/5" inputMode="decimal" placeholder="Nhập điểm" value={v.score} onChange={num('score')} />
            </div>
          </SectionCard>

          <SectionCard title="Hình ảnh và tài liệu sau sự kiện" className="ev-card">
            <div className="ev-grid-2">
              <UploadBox title="Tải ảnh sự kiện" hint="JPG/PNG, tối đa 30 ảnh" accept="image/png,image/jpeg" multiple height={120} />
              <UploadBox title="Tải tài liệu" hint="Báo cáo, bài trình bày (PDF, XLSX…)" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx" multiple height={120} />
            </div>
          </SectionCard>
        </div>

        <aside className="ev-aside">
          <SectionCard title="Xuất bản" className="ev-card">
            <label className="ev-switch-row">
              <span>
                <strong>Hiển thị danh sách DN tham dự</strong>
                <small>Chỉ hiển thị tên doanh nghiệp</small>
              </span>
              <Switch checked={showList} onChange={setShowList} />
            </label>
            <dl className="ev-kv is-boxed">
              <div>
                <dt>Trạng thái</dt>
                <dd>Nháp</dd>
              </div>
              <div>
                <dt>Người tổng hợp</dt>
                <dd>Biên tập viên</dd>
              </div>
              <div>
                <dt>Cập nhật</dt>
                <dd>{event.updatedAt}</dd>
              </div>
            </dl>
          </SectionCard>
          <SectionCard title="Quy trình" className="ev-card">
            <ol className="ev-history">
              {FLOW.map((f, i) => (
                <li key={f.title} className={i === 0 ? 'is-primary' : 'is-muted'}>
                  <strong>{f.title}</strong>
                  <span>{f.who}</span>
                </li>
              ))}
            </ol>
          </SectionCard>
        </aside>
      </div>

      <div className="ev-bottom-bar">
        {/* Figma: ghi chú không icon; điện thoại bỏ hẳn ghi chú. */}
        <p className="ev-bottom-note ev-desktop-only">Kết quả tổng hợp chỉ đăng tải được sau khi được phê duyệt.</p>
        <div className="ev-bottom-actions">
          <AppButton className="ev-desktop-only" variant="primary-outline" label="Huỷ" href={back} />
          <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="save" />} label="Lưu nháp" onClick={saveDraft} />
          <AppButton
            className="ev-desktop-only"
            variant="primary-outline"
            leadingIcon={<SvgIcon name="eye" />}
            label="Xem trước"
            onClick={() => message.info('Lưu nháp để xem trước bài tổng hợp')}
          />
          <AppButton leadingIcon={<SvgIcon name="send" />} label="Gửi phê duyệt" onClick={submit} />
        </div>
      </div>

      <EventDialog
        open={dialog === 'invalid'}
        onClose={() => setDialog(null)}
        tone="danger"
        icon={<SvgIcon name="alert-30" size={30} />}
        title="Dữ liệu chưa hợp lệ"
        description="Thông tin bài tổng hợp chưa hợp lệ. Bạn vui lòng kiểm tra lại thông tin."
        actions={
          <>
            <AppButton variant="primary-outline" block label="Đóng" onClick={() => setDialog(null)} />
            <AppButton block leadingIcon={<SvgIcon name="edit" />} label="Chỉnh sửa" onClick={() => setDialog(null)} />
          </>
        }
      />

      <EventDialog
        open={dialog === 'submit'}
        onClose={() => setDialog(null)}
        icon={<SvgIcon name="send-30" size={30} />}
        width={540}
        title="Gửi duyệt bài tổng hợp"
        description="Bài tổng hợp sẽ được chuyển để xem xét, phê duyệt. Trong thời gian chờ duyệt, bạn không thể chỉnh sửa bài."
        confirmLabel="Gửi duyệt"
        confirmIcon={<SvgIcon name="send" />}
        onConfirm={() => {
          message.success('Đã gửi duyệt bài tổng hợp')
          router.push(`${back}?tab=summary`)
        }}
      >
        <EventBrief title={v.title} meta={`Sự kiện: ${event.title} · ${event.startDate ?? ''}`} />
        <fieldset className="ev-publish-time">
          <legend>Gửi đến</legend>
          <Radio.Group value={reviewer} onChange={(e) => setReviewer(e.target.value)} className="ev-radio-col">
            <Radio value="content">Kiểm duyệt nội dung</Radio>
            <Radio value="admin">Quản trị hệ thống</Radio>
          </Radio.Group>
        </fieldset>
        <AppTextarea label="Ghi chú gửi người duyệt" placeholder="Nhập ghi chú (không bắt buộc)" rows={3} value={note} onChange={setNote} />
      </EventDialog>
    </EventShell>
  )
}
