'use client'

/**
 * Màn "Chi tiết, xử lý phản ánh" của Quản trị hệ thống (Figma): trái là người gửi, nội dung, lịch sử;
 * phải là 1) tiếp nhận / từ chối, 2) trạng thái + trả lời, và các nút Lưu / chuyển xử lý / đóng.
 * Dữ liệu mẫu: thao tác chỉ đổi trên trang; bắt buộc nhập (lý do từ chối) theo REQUIRE_VALIDATION (đang bật).
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckOutlined, FileOutlined, LeftOutlined, LockOutlined, PrinterOutlined, UploadOutlined } from '@ant-design/icons'
import { App, Checkbox, Radio } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import { ADMIN_STATUS_LABELS } from '@/core/services/feedback-admin'
import { REQUIRE_VALIDATION } from '@/core/utils/constants/validation'
import type { AdminFeedback, AdminFeedbackStatus } from '@/core/types/feedback'

const STATUS_OPTIONS = (['processing', 'done'] as const).map((v) => ({ value: v, label: ADMIN_STATUS_LABELS[v] }))

type HistoryItem = { title: string; by: string }

const now = () => new Date().toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }).replace(',', '')

function Info({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="fbd-info">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function AdminFeedbackDetail({ feedback }: { feedback: AdminFeedback }) {
  const { message } = App.useApp()
  const router = useRouter()
  const sentAt = `${feedback.sentDate} ${feedback.sentTime}`
  const [status, setStatus] = useState<AdminFeedbackStatus>(feedback.status)
  const [decision, setDecision] = useState<'accept' | 'reject'>('accept')
  const [reason, setReason] = useState('')
  const [next, setNext] = useState<AdminFeedbackStatus>('processing')
  const [reply, setReply] = useState('')
  const [replyFile, setReplyFile] = useState<File | null>(null)
  const [notify, setNotify] = useState(true)
  const [history, setHistory] = useState<HistoryItem[]>([
    { title: 'Gửi phản ánh', by: `${feedback.sender} – ${feedback.company} · ${sentAt}` },
    { title: 'Hệ thống kiểm tra hợp lệ, chuyển chờ tiếp nhận', by: `Hệ thống · ${sentAt}` },
  ])

  const update = (nextStatus: AdminFeedbackStatus, title: string) => {
    setStatus(nextStatus)
    setHistory((list) => [...list, { title, by: `Quản trị viên · ${now()}` }])
    message.success(title)
  }

  /** `forward`: "Lưu và chuyển xử lý" đưa sang Đang xử lý; "Lưu" giữ theo lựa chọn ở bước 1. */
  const save = (forward: boolean) => {
    if (decision === 'reject') {
      if (REQUIRE_VALIDATION && !reason.trim()) return message.error('Vui lòng nhập lý do từ chối')
      return update('rejected', 'Từ chối tiếp nhận phản ánh')
    }
    if (forward) return update(next, next === 'done' ? 'Cập nhật kết quả xử lý' : 'Chuyển cơ quan chức năng xử lý')
    update(status === 'pending' ? 'received' : status, 'Lưu thông tin tiếp nhận, trả lời')
  }

  return (
    <div className="container fbd-body">
      <div className="fbd-head">
        <div>
          <h2>
            {feedback.code} · {feedback.title}
          </h2>
          <span className={`fb-pill is-${status}`}>{ADMIN_STATUS_LABELS[status]}</span>
        </div>
        <div className="fbd-head-actions">
          <AppButton variant="primary-outline" leadingIcon={<LeftOutlined />} label="Quay lại" onClick={() => router.push('/tiep-nhan-phan-anh')} />
          <AppButton variant="primary-outline" leadingIcon={<PrinterOutlined />} label="In phản ánh" onClick={() => window.print()} />
        </div>
      </div>

      <div className="fbd-layout">
        <div className="fbd-main">
          <SectionCard title="Thông tin người gửi">
            <Info
              items={[
                ['Họ và tên', feedback.sender],
                ['Doanh nghiệp', feedback.company],
                ['Email', feedback.email],
                ['Số điện thoại', feedback.phone],
                ['Địa chỉ', feedback.address],
                ['Loại tài khoản', 'Người dùng DNNVV'],
              ]}
            />
          </SectionCard>

          <SectionCard title="Nội dung phản ánh">
            <Info
              items={[
                ['Ngày gửi', sentAt],
                ['Hạn tiếp nhận', feedback.deadline],
              ]}
            />
            <p className="fbd-label">Tiêu đề</p>
            <p className="fbd-subject">{feedback.title}</p>
            <p className="fbd-content">{feedback.content}</p>
            <div className="fbd-file">
              <span aria-hidden>
                <FileOutlined />
              </span>
              <div>
                <strong>{feedback.attachment.name}</strong>
                <small>PDF · {feedback.attachment.size}</small>
              </div>
              <AppButton variant="primary-outline" label="Tải về" onClick={() => message.info('Dữ liệu mẫu, không có tệp thật')} />
            </div>
          </SectionCard>

          <SectionCard title="Lịch sử xử lý">
            <ol className="fbd-history">
              {history.map((h, i) => (
                <li key={i}>
                  <strong>{h.title}</strong>
                  <small>{h.by}</small>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>

        <div className="fbd-side">
          <section className="fbd-box">
            <h2>
              <span>1</span> Tiếp nhận phản ánh
            </h2>
            <Radio.Group
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              options={[
                { value: 'accept', label: 'Tiếp nhận' },
                { value: 'reject', label: 'Từ chối tiếp nhận' },
              ]}
            />
            <AppTextarea label="Lý do từ chối" rows={4} placeholder={'Bắt buộc nhập khi chọn "Từ chối tiếp nhận"'} value={reason} onChange={setReason} />
          </section>

          <section className="fbd-box">
            {/* Figma: bước 2 xám khi phản ánh còn chờ tiếp nhận; các ô vẫn nhập được. */}
            <h2 className={status === 'pending' ? 'is-waiting' : undefined}>
              <span>2</span> Cập nhật trạng thái, trả lời
            </h2>
            <AppSelect<AdminFeedbackStatus>
              label="Trạng thái"
              required
              allowClear={false}
              options={STATUS_OPTIONS}
              value={next}
              onChange={(v) => setNext(v as AdminFeedbackStatus)}
            />
            <AppTextarea label="Nội dung trả lời" rows={4} placeholder="Nhập nội dung trả lời doanh nghiệp" value={reply} onChange={setReply} />
            <label className="fbd-upload">
              <UploadOutlined /> {replyFile ? replyFile.name : 'Đính kèm văn bản trả lời'}
              <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setReplyFile(e.target.files?.[0] ?? null)} />
            </label>
            <Checkbox checked={notify} onChange={(e) => setNotify(e.target.checked)}>
              Gửi thông báo kết quả cho người gửi (email, ứng dụng)
            </Checkbox>
          </section>

          <section className="fbd-box">
            <div className="fbd-buttons">
              <AppButton variant="primary-outline" leadingIcon={<CheckOutlined />} label="Lưu" onClick={() => save(false)} />
              <AppButton label="Lưu và chuyển xử lý" onClick={() => save(true)} />
              <AppButton variant="danger-outline" leadingIcon={<LockOutlined />} label="Đóng phản ánh" onClick={() => update('done', 'Đóng phản ánh')} />
            </div>
            <p className="fbd-note">
              &quot;Đóng phản ánh&quot; chỉ dùng khi phản ánh đã được xử lý xong; sau khi đóng, doanh nghiệp được mời đánh giá
              chất lượng xử lý.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
