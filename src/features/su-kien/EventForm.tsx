'use client'

/**
 * Form "Thêm mới / Cập nhật sự kiện" (route /quan-ly-su-kien/them-moi và /[id]/sua,
 * Figma "SK – Thêm mới sự kiện" desktop + 3 bước mobile).
 * - Máy tính: một trang, cột trái (thông tin chung, thời gian địa điểm, nội dung, chương trình, tài liệu),
 *   cột phải (ảnh bìa, cấu hình đăng ký); thanh nút dính đáy: Huỷ / Lưu nháp / Xem trước / Gửi phê duyệt.
 * - Điện thoại (≤ 860px): chia 3 bước (Thông tin chung → Thời gian, địa điểm, đăng ký → Nội dung và gửi);
 *   khối không thuộc bước đang xem có class ev-step-hidden (CSS chỉ ẩn ở khổ điện thoại), nên máy tính vẫn
 *   thấy đủ và không phải render khác nhau theo thiết bị.
 * - Gửi phê duyệt: kiểm tra trường bắt buộc; thiếu → hộp thoại "Dữ liệu chưa hợp lệ", đủ → "Gửi duyệt sự kiện?".
 * ponytail: chưa có API lưu; Lưu nháp / Gửi chỉ báo thành công rồi về danh sách.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { EVENT_OPTIONS, FORMAT_LABEL } from '@/core/services/events'
import type { EventAgendaItem, EventFormat, EventItem } from '@/core/types/event'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { FormField } from '@/shared/components/ui/FormField'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { App, Radio, Switch } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import { EVENTS_PATH, EventShell } from '@/features/su-kien/EventShell'
import { EventBrief, EventDialog } from '@/features/su-kien/EventDialog'
import { EventSteps, UploadBox } from '@/features/su-kien/parts'

type Values = {
  title: string
  type: string | null
  field: string | null
  organizer: string | null
  coordinator: string
  audience: string[]
  summary: string
  start: string
  end: string
  format: EventFormat | null
  location: string
  link: string
  content: string
  agenda: EventAgendaItem[]
  allowRegister: boolean
  capacity: string
  deadline: string
  perCompany: string
  qr: boolean
  checkinBefore: string
}

/** Trường bắt buộc + bước (mobile) chứa nó: thiếu thì nhảy về đúng bước khi bấm "Chỉnh sửa". */
const REQUIRED: { key: keyof Values; step: number }[] = [
  { key: 'title', step: 1 },
  { key: 'type', step: 1 },
  { key: 'field', step: 1 },
  { key: 'organizer', step: 1 },
  { key: 'summary', step: 1 },
  { key: 'start', step: 2 },
  { key: 'end', step: 2 },
  { key: 'format', step: 2 },
]

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }))

function fromEvent(e?: EventItem): Values {
  return {
    title: e?.title ?? '',
    type: e?.type ?? null,
    field: e?.field ?? null,
    organizer: e?.organizer ?? null,
    coordinator: e?.coordinator ?? '',
    audience: e?.audience ? e.audience.split(', ').filter((a) => EVENT_OPTIONS.audience.includes(a)) : [],
    summary: e?.description.slice(0, 300) ?? '',
    start: '',
    end: '',
    format: e?.format ?? null,
    location: e?.location ?? '',
    link: '',
    content: e?.description ?? '',
    agenda: e?.agenda.length ? e.agenda : [{ time: '', content: '', speaker: '' }],
    allowRegister: true,
    capacity: e?.capacity ? String(e.capacity) : '',
    deadline: '',
    perCompany: e?.perCompany ? String(e.perCompany) : '',
    qr: true,
    checkinBefore: '',
  }
}

export function EventForm({ event }: { event?: EventItem }) {
  const { message } = App.useApp()
  const router = useRouter()
  const [v, setV] = useState<Values>(() => fromEvent(event))
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [step, setStep] = useState(1)
  const [dialog, setDialog] = useState<'invalid' | 'submit' | null>(null)
  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((s) => ({ ...s, [k]: val }))
    // Sửa trường đang báo lỗi thì xoá lỗi ngay, không bắt người dùng bấm gửi lại mới thấy hết đỏ.
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const title = event ? 'Cập nhật sự kiện' : 'Thêm mới sự kiện'

  const validate = (onlyStep?: number) => {
    const next: typeof errors = {}
    for (const r of REQUIRED) {
      if (onlyStep && r.step !== onlyStep) continue
      const val = v[r.key]
      if (!val || (typeof val === 'string' && !val.trim())) next[r.key] = 'Vui lòng nhập thông tin'
    }
    setErrors(next)
    return next
  }

  const submit = () => {
    const errs = validate()
    setDialog(Object.keys(errs).length ? 'invalid' : 'submit')
  }
  const saveDraft = () => {
    message.success('Đã lưu nháp sự kiện')
    router.push(EVENTS_PATH)
  }
  const next = () => {
    if (Object.keys(validate(step)).length) return
    setStep((s) => s + 1)
    window.scrollTo({ top: 0 })
  }
  const hidden = (s: number) => (step === s ? '' : ' ev-step-hidden')

  const setAgenda = (i: number, patch: Partial<EventAgendaItem>) =>
    set('agenda', v.agenda.map((row, j) => (j === i ? { ...row, ...patch } : row)))

  return (
    <EventShell
      title={title}
      crumbs={[{ name: 'Quản lý sự kiện', href: EVENTS_PATH }, { name: event ? 'Cập nhật' : 'Thêm mới' }]}
      backHref={event ? `${EVENTS_PATH}/${event.id}` : EVENTS_PATH}
    >
      <div className="ev-form-steps">
        <div className="ev-desktop-only">
          <EventSteps steps={['Tạo sự kiện', 'Gửi duyệt', 'Kiểm duyệt nội dung', 'Đăng tải sự kiện']} current={0} />
        </div>
        <div className="ev-mobile-only">
          <EventSteps
            steps={['Thông tin chung', 'Thời gian, địa điểm, đăng ký', 'Nội dung và gửi']}
            current={step - 1}
            legend
          />
        </div>
      </div>

      <div className="ev-layout ev-form">
        <div className="ev-main">
          <SectionCard title="Thông tin chung" className={`ev-card ev-o-1${hidden(1)}`} bodyClassName="ev-fields">
            <AppInput label="Tên sự kiện" required placeholder="Nhập tên sự kiện" value={v.title} onChange={(x) => set('title', x)} errorMessage={errors.title} />
            <div className="ev-grid-2">
              <AppSelect label="Loại sự kiện" required placeholder="Chọn loại: hội thảo, tập huấn, diễn đàn…" options={opts(EVENT_OPTIONS.type)} value={v.type} onChange={(x) => set('type', x as string | null)} errorMessage={errors.type} />
              <AppSelect label="Lĩnh vực" required placeholder="Chọn lĩnh vực" options={opts(EVENT_OPTIONS.field)} value={v.field} onChange={(x) => set('field', x as string | null)} errorMessage={errors.field} />
              <AppSelect label="Ban tổ chức" required placeholder="Chọn đơn vị tổ chức" options={opts(EVENT_OPTIONS.organizer)} value={v.organizer} onChange={(x) => set('organizer', x as string | null)} errorMessage={errors.organizer} />
              <AppInput label="Đơn vị phối hợp" placeholder="Nhập đơn vị phối hợp (nếu có)" value={v.coordinator} onChange={(x) => set('coordinator', x)} />
            </div>
            <AppSelect label="Đối tượng tham dự" multiple placeholder="Chọn đối tượng: DNNVV, hộ kinh doanh, HTX…" options={opts(EVENT_OPTIONS.audience)} value={v.audience} onChange={(x) => set('audience', (x as string[] | null) ?? [])} />
            {/* Figma không có bộ đếm ký tự; maxLength vẫn chặn quá 300. */}
            <AppTextarea label="Mô tả ngắn" required rows={3} maxLength={300} placeholder="Tối đa 300 ký tự, hiển thị trên danh sách sự kiện" value={v.summary} onChange={(x) => set('summary', x)} errorMessage={errors.summary} />
          </SectionCard>

          <SectionCard title="Thời gian và địa điểm" className={`ev-card ev-o-2${hidden(2)}`} bodyClassName="ev-fields">
            <div className="ev-grid-2">
              <AppInputDate label="Bắt đầu" required showTime placeholder="dd/mm/yyyy hh:mm" value={v.start} onChange={(x) => set('start', x)} errorMessage={errors.start} />
              <AppInputDate label="Kết thúc" required showTime placeholder="dd/mm/yyyy hh:mm" value={v.end} onChange={(x) => set('end', x)} errorMessage={errors.end} />
            </div>
            <FormField id="ev-format" label="Hình thức" required errorMessage={errors.format}>
              <Radio.Group id="ev-format" value={v.format} onChange={(e) => set('format', e.target.value)} options={Object.entries(FORMAT_LABEL).map(([value, label]) => ({ value, label }))} />
            </FormField>
            <AppInput label="Địa điểm tổ chức" leadingIcon={<SvgIcon name="pin" />} placeholder="Nhập địa chỉ (bắt buộc với hình thức trực tiếp, kết hợp)" value={v.location} onChange={(x) => set('location', x)} />
            {/* Đường dẫn họp chỉ có ý nghĩa với trực tuyến / kết hợp: trực tiếp thì ẩn cho gọn form. */}
            {v.format !== 'offline' && (
              <AppInput label="Đường dẫn họp trực tuyến" leadingIcon={<SvgIcon name="globe" />} placeholder="Nhập đường dẫn (bắt buộc với hình thức trực tuyến)" value={v.link} onChange={(x) => set('link', x)} />
            )}
          </SectionCard>

          <SectionCard title="Nội dung chi tiết" className={`ev-card ev-o-5${hidden(3)}`}>
            {/* ponytail: ô văn bản thường thay trình soạn thảo định dạng (B/I/U, link, ảnh); thêm editor khi khách chốt thư viện. */}
            <AppTextarea rows={8} maxLength={20000} aria-label="Nội dung chi tiết" placeholder="Nhập giới thiệu, mục tiêu, nội dung chính của sự kiện…" value={v.content} onChange={(x) => set('content', x)} />
          </SectionCard>

          <SectionCard title="Chương trình sự kiện" className={`ev-card ev-o-6${hidden(3)}`}>
            <div className="ev-agenda-edit">
              {/* Khung viền bo 6px bao đầu cột + các dòng như bảng của Figma desktop. */}
              <div className="ev-agenda-box">
                <div className="ev-agenda-head" aria-hidden="true">
                  <span>Thời gian</span>
                  <span>Nội dung</span>
                  <span>Người trình bày</span>
                  <span />
                </div>
                {v.agenda.map((row, i) => (
                  <div key={i} className="ev-agenda-row">
                    <AppInput aria-label="Thời gian" placeholder="hh:mm – hh:mm" value={row.time} onChange={(x) => setAgenda(i, { time: x })} />
                    <AppInput aria-label="Nội dung" placeholder="Nhập nội dung" value={row.content} onChange={(x) => setAgenda(i, { content: x })} />
                    <AppInput aria-label="Người trình bày" placeholder="Nhập tên" value={row.speaker} onChange={(x) => setAgenda(i, { speaker: x })} />
                    {/* Figma: viền hồng #f3b6bf + icon đỏ (ev-icon-btn is-danger), không phải danger-outline viền đỏ đậm. */}
                    <AppButton
                      size="sm"
                      variant="secondary-outline"
                      className="ev-icon-btn is-danger"
                      aria-label="Xoá dòng"
                      leadingIcon={<SvgIcon name="trash" />}
                      onClick={() => set('agenda', v.agenda.filter((_, j) => j !== i))}
                    />
                  </div>
                ))}
              </div>
              <AppButton
                variant="primary-outline"
                block
                leadingIcon={<SvgIcon name="plus" />}
                label="Thêm dòng chương trình"
                onClick={() => set('agenda', [...v.agenda, { time: '', content: '', speaker: '' }])}
              />
            </div>
          </SectionCard>

          <SectionCard title="Tài liệu đính kèm" className={`ev-card ev-o-7${hidden(3)}`}>
            <UploadBox title="Kéo thả hoặc bấm để chọn tệp" hint="PDF, DOCX, PPTX, XLSX · tối đa 20 MB/tệp" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx" multiple />
          </SectionCard>
        </div>

        <aside className="ev-aside">
          <SectionCard title="Ảnh bìa" className={`ev-card ev-o-4${hidden(3)}`}>
            <UploadBox title="Tải ảnh bìa" hint="Tỷ lệ 16:9, tối thiểu 1200×675 px, JPG/PNG" accept="image/png,image/jpeg" height={180} cover />
          </SectionCard>

          <SectionCard title="Cấu hình đăng ký tham dự" className={`ev-card ev-o-3${hidden(2)}`} bodyClassName="ev-fields">
            <label className="ev-switch-row">
              <span>
                <strong>Cho phép đăng ký trên Cổng</strong>
                <small>Doanh nghiệp đăng ký bằng tài khoản</small>
              </span>
              <Switch checked={v.allowRegister} onChange={(x) => set('allowRegister', x)} />
            </label>
            {/* Tắt đăng ký thì các ô số lượng / hạn đăng ký không còn ý nghĩa → khoá lại. */}
            <AppInput label="Số lượng tối đa" type="unit" unit="người" inputMode="numeric" placeholder="Nhập số chỗ" disabled={!v.allowRegister} value={v.capacity} onChange={(x) => set('capacity', x.replace(/\D/g, ''))} />
            <AppInputDate label="Hạn đăng ký" showTime placeholder="dd/mm/yyyy hh:mm" disabled={!v.allowRegister} value={v.deadline} onChange={(x) => set('deadline', x)} />
            <AppInput label="Số người tối đa / doanh nghiệp" type="unit" unit="người" inputMode="numeric" placeholder="Nhập số" disabled={!v.allowRegister} value={v.perCompany} onChange={(x) => set('perCompany', x.replace(/\D/g, ''))} />
            <label className="ev-switch-row">
              <span>
                <strong>Check-in bằng mã QR</strong>
                <small>Sinh mã QR cho từng đăng ký</small>
              </span>
              <Switch checked={v.qr} onChange={(x) => set('qr', x)} />
            </label>
            <AppInput label="Mở check-in trước giờ bắt đầu" type="unit" unit="phút" inputMode="numeric" placeholder="Nhập số phút" disabled={!v.qr} value={v.checkinBefore} onChange={(x) => set('checkinBefore', x.replace(/\D/g, ''))} />
          </SectionCard>
        </aside>
      </div>

      <div className="ev-bottom-bar">
        <p className={`ev-bottom-note${step === 3 ? '' : ' ev-step-hidden'}`}>
          <SvgIcon name="info" size={18} /> Sự kiện chỉ hiển thị trên Cổng sau khi được Kiểm duyệt nội dung phê duyệt và Biên tập viên đăng tải.
        </p>
        <div className="ev-bottom-actions ev-desktop-only">
          <AppButton variant="primary-outline" label="Huỷ" href={EVENTS_PATH} />
          <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="save" />} label="Lưu nháp" onClick={saveDraft} />
          <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="eye" />} label="Xem trước" onClick={() => message.info('Lưu nháp để xem trước trang sự kiện')} />
          <AppButton leadingIcon={<SvgIcon name="send" />} label="Gửi phê duyệt" onClick={submit} />
        </div>
        <div className="ev-bottom-actions ev-mobile-only">
          {step === 2 ? (
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="chevron-left" />} label="Quay lại" onClick={() => setStep(1)} />
          ) : (
            <AppButton variant="primary-outline" leadingIcon={<SvgIcon name="save" />} label="Lưu nháp" onClick={saveDraft} />
          )}
          {step < 3 ? (
            <AppButton leadingIcon={<SvgIcon name="chevron-right" />} label="Tiếp tục" onClick={next} />
          ) : (
            <AppButton leadingIcon={<SvgIcon name="send" />} label="Gửi phê duyệt" onClick={submit} />
          )}
        </div>
      </div>

      <EventDialog
        open={dialog === 'invalid'}
        onClose={() => setDialog(null)}
        tone="danger"
        icon={<SvgIcon name="alert-30" size={30} />}
        title="Dữ liệu chưa hợp lệ"
        description="Thông tin sự kiện chưa hợp lệ. Bạn vui lòng kiểm tra lại thông tin."
        actions={
          <>
            <AppButton variant="primary-outline" block label="Đóng" onClick={() => setDialog(null)} />
            <AppButton
              block
              leadingIcon={<SvgIcon name="edit" />}
              label="Chỉnh sửa"
              onClick={() => {
                // Điện thoại: nhảy về bước đầu tiên có trường lỗi (máy tính thấy hết nên không đổi gì).
                const first = REQUIRED.find((r) => errors[r.key])
                if (first) setStep(first.step)
                setDialog(null)
              }}
            />
          </>
        }
      />

      <EventDialog
        open={dialog === 'submit'}
        onClose={() => setDialog(null)}
        icon={<SvgIcon name="send-30" size={30} />}
        title="Gửi duyệt sự kiện?"
        description="Sự kiện sẽ được xem xét. Trong thời gian chờ phê duyệt, bạn không thể chỉnh sửa sự kiện."
        confirmLabel="Gửi phê duyệt"
        confirmIcon={<SvgIcon name="send" />}
        onConfirm={() => {
          message.success('Đã gửi phê duyệt sự kiện')
          router.push(EVENTS_PATH)
        }}
      >
        <EventBrief title={v.title} meta={[v.start && v.end ? `${v.start} – ${v.end}` : '', v.format ? FORMAT_LABEL[v.format] : ''].filter(Boolean).join(' · ')} />
      </EventDialog>
    </EventShell>
  )
}
