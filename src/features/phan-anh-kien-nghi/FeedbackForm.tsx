'use client'

/**
 * Biểu mẫu "Tiếp nhận phản ánh, kiến nghị" (Figma web + điện thoại): thông tin người gửi, tiêu đề, nội dung,
 * tệp đính kèm, mã xác nhận, cam kết; "Xem trước" mở hộp xem lại, "Gửi phản ánh" kiểm tra rồi báo thành công.
 * Kiểm tra bắt buộc / mã xác nhận / cam kết theo REQUIRE_VALIDATION (đang bật).
 * Chưa có API: không gửi đi đâu, tệp chỉ nằm trên trang. Mã xác nhận là mô phỏng phía client.
 * `fromAccount`: biến thể người dùng đã đăng nhập (dải thông báo, nhãn và chữ gợi ý theo Figma).
 * Điện thoại: hàng nút ghim trên thanh tab đáy, ẩn "Nhập lại" và thanh công cụ soạn thảo (đúng Figma).
 */

import { useState } from 'react'
import {
  BoldOutlined,
  DeleteOutlined,
  EyeOutlined,
  FileOutlined,
  InfoCircleOutlined,
  ItalicOutlined,
  LinkOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { REQUIRE_VALIDATION } from '@/core/utils/constants/validation'
import { App, Checkbox } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppModal } from '@/shared/components/ui/AppModal'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { SectionCard } from '@/shared/components/ui/SectionCard'
import type { FeedbackInput } from '@/core/types/feedback'

const MAX_CONTENT = 5000
const MAX_FILES = 5
const MAX_SIZE_MB = 10
const ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
const CONTENT_ID = 'fb-content'
// Bỏ các ký tự dễ nhầm (0/O, 1/I) khỏi mã xác nhận.
const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newCaptcha = () =>
  Array.from({ length: 5 }, () => CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)]).join('')

export const EMPTY_FEEDBACK: FeedbackInput = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
  title: '',
  content: '',
}

type Errors = Partial<Record<keyof FeedbackInput | 'captcha' | 'agree', string>>

function validate(values: FeedbackInput, captchaOk: boolean, agree: boolean): Errors {
  const errors: Errors = {}
  const required = (key: keyof FeedbackInput, label: string) => {
    if (!values[key].trim()) errors[key] = `Vui lòng nhập ${label}`
  }
  required('name', 'họ và tên')
  required('email', 'email')
  required('phone', 'số điện thoại')
  required('address', 'địa chỉ')
  required('title', 'tiêu đề')
  required('content', 'nội dung')
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Email không đúng định dạng'
  if (!errors.phone && !/^\+?\d[\d .-]{8,}$/.test(values.phone.trim())) errors.phone = 'Số điện thoại không đúng định dạng'
  if (!captchaOk) errors.captcha = 'Mã xác nhận chưa đúng'
  if (!agree) errors.agree = 'Vui lòng tick cam kết trước khi gửi'
  return errors
}

const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

/**
 * @param initial     Giá trị ban đầu; "Nhập lại" trả về đúng giá trị này.
 * @param fromAccount Thông tin người gửi được điền sẵn từ tài khoản.
 * @param onSubmit Gọi sau khi kiểm tra hợp lệ.
 */
export function FeedbackForm({
  initial = EMPTY_FEEDBACK,
  fromAccount = false,
  onSubmit,
}: {
  initial?: FeedbackInput
  fromAccount?: boolean
  onSubmit?: (values: FeedbackInput) => void
}) {
  const { message } = App.useApp()
  const [values, setValues] = useState(initial)
  const [files, setFiles] = useState<File[]>([])
  const [captcha, setCaptcha] = useState('7K2X9')
  const [typed, setTyped] = useState('')
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [preview, setPreview] = useState(false)

  const field = (key: keyof FeedbackInput) => ({
    value: values[key],
    errorMessage: errors[key],
    onChange: (value: string) => {
      setValues((v) => ({ ...v, [key]: value }))
      setErrors((e) => ({ ...e, [key]: undefined }))
    },
  })

  const addFiles = (input: FileList | null) => {
    const next = [...files]
    for (const file of Array.from(input ?? [])) {
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
      if (!ACCEPT.split(',').includes(extension)) message.error(`"${file.name}" không đúng định dạng cho phép`)
      else if (file.size > MAX_SIZE_MB * 1024 * 1024) message.error(`"${file.name}" vượt quá ${MAX_SIZE_MB}MB`)
      else if (next.length >= MAX_FILES) message.error(`Tối đa ${MAX_FILES} tệp`)
      else next.push(file)
    }
    setFiles(next)
  }

  const fileInput = (
    <input
      type="file"
      multiple
      accept={ACCEPT}
      onChange={(e) => {
        addFiles(e.target.files)
        e.target.value = '' // chọn lại đúng tệp vừa xoá vẫn nhận
      }}
    />
  )

  /** Bọc đoạn đang chọn trong ô nội dung bằng ký hiệu định dạng (không dùng thư viện soạn thảo). */
  const wrap = (before: string, after = '') => {
    const el = document.getElementById(CONTENT_ID) as HTMLTextAreaElement | null
    if (!el) return
    const { selectionStart: start, selectionEnd: end, value } = el
    const next = value.slice(0, start) + before + value.slice(start, end) + after + value.slice(end)
    field('content').onChange(next.slice(0, MAX_CONTENT))
    el.focus()
  }

  const reset = () => {
    setValues(initial)
    setFiles([])
    setTyped('')
    setAgree(false)
    setErrors({})
  }

  const submit = () => {
    const found = REQUIRE_VALIDATION ? validate(values, typed.trim().toUpperCase() === captcha, agree) : {}
    setErrors(found)
    setPreview(false)
    if (Object.keys(found).length) {
      message.error('Vui lòng kiểm tra lại các trường còn thiếu hoặc sai')
      return
    }
    message.success('Đã gửi phản ánh, kiến nghị')
    onSubmit?.(values)
    reset()
    setCaptcha(newCaptcha())
  }

  return (
    <SectionCard title="Tiếp nhận phản ánh, kiến nghị" className="fb-card">
      <form
        className="fb-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {fromAccount && (
          <p className="fb-notice">
            <InfoCircleOutlined aria-hidden />
            <span className="fb-web">
              Thông tin người gửi được lấy từ tài khoản doanh nghiệp đang đăng nhập. Bạn có thể chỉnh sửa trước khi gửi.
            </span>
            <span className="fb-mobile">Thông tin người gửi lấy từ tài khoản đăng nhập.</span>
          </p>
        )}
        <div className="fb-grid">
          <AppInput label="Họ và tên" required size="lg" placeholder="Nhập họ và tên" {...field('name')} />
          <AppInput
            label={fromAccount ? 'Doanh nghiệp' : 'Tên doanh nghiệp'}
            size="lg"
            placeholder="Nhập tên doanh nghiệp"
            {...field('company')}
          />
          <AppInput label="Email" required type="email" size="lg" placeholder="Nhập địa chỉ email" {...field('email')} />
          <AppInput label="Số điện thoại" required type="tel" size="lg" placeholder="Nhập số điện thoại" {...field('phone')} />
        </div>
        <AppInput label="Địa chỉ" required size="lg" placeholder="Nhập địa chỉ liên hệ" {...field('address')} />
        <AppInput label="Tiêu đề" required size="lg" placeholder="Nhập tiêu đề phản ánh, kiến nghị" {...field('title')} />

        <div>
          <label className="app-field-label" htmlFor={CONTENT_ID}>
            Nội dung<span className="app-field-required" aria-hidden="true">*</span>
          </label>
          <div className="fb-editor-box">
            <div className="fb-toolbar" role="toolbar" aria-label="Định dạng nội dung">
              <button type="button" aria-label="In đậm" onClick={() => wrap('**', '**')}>
                <BoldOutlined />
              </button>
              <button type="button" aria-label="In nghiêng" onClick={() => wrap('_', '_')}>
                <ItalicOutlined />
              </button>
              <button type="button" aria-label="Gạch đầu dòng" onClick={() => wrap('\n- ')}>
                <UnorderedListOutlined />
              </button>
              <button type="button" aria-label="Chèn liên kết" onClick={() => wrap('[', '](https://)')}>
                <LinkOutlined />
              </button>
              <label aria-label="Đính kèm tệp">
                <UploadOutlined />
                {fileInput}
              </label>
            </div>
            <AppTextarea
              id={CONTENT_ID}
              rows={8}
              maxLength={MAX_CONTENT}
              placeholder={
                fromAccount
                  ? 'Mô tả cụ thể nội dung phản ánh, kiến nghị: sự việc, thời gian, địa điểm, cơ quan liên quan và đề xuất của doanh nghiệp...'
                  : 'Nhập nội dung phản ánh, kiến nghị'
              }
              {...field('content')}
            />
          </div>
          <p className="fb-counter">
            {values.content.length.toLocaleString('vi-VN')} / {MAX_CONTENT.toLocaleString('vi-VN')} ký tự
          </p>
        </div>

        <div>
          <span className="app-field-label">Tệp đính kèm</span>
          <div
            className="fb-dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              addFiles(e.dataTransfer.files)
            }}
          >
            <label className="fb-pick">
              <UploadOutlined />
              <span className="fb-web">Chọn tệp</span>
              <span className="fb-mobile">Chọn tệp hoặc chụp ảnh</span>
              {fileInput}
            </label>
            <p className="fb-web">
              hoặc kéo thả tệp vào đây. Định dạng PDF, DOC, DOCX, JPG, PNG; tối đa {MAX_SIZE_MB} MB/tệp, tối đa {MAX_FILES} tệp.
            </p>
          </div>
          <p className="fb-mobile fb-hint">
            PDF, DOC, DOCX, JPG, PNG · tối đa {MAX_SIZE_MB} MB/tệp, {MAX_FILES} tệp
          </p>
          {files.length > 0 && (
            <ul className="fb-files">
              {files.map((file, i) => (
                <li key={`${file.name}-${i}`}>
                  <span aria-hidden>
                    <FileOutlined />
                  </span>
                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {file.name.split('.').pop()?.toUpperCase()} · {fileSize(file.size)} · Đã tải lên
                    </small>
                  </div>
                  <button type="button" aria-label={`Xoá tệp ${file.name}`} onClick={() => setFiles(files.filter((_, n) => n !== i))}>
                    <DeleteOutlined />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="fb-captcha">
          <AppInput
            label="Mã xác nhận"
            required
            size="lg"
            maxLength={5}
            placeholder="Nhập mã"
            value={typed}
            errorMessage={errors.captcha}
            onChange={(value) => {
              setTyped(value)
              setErrors((e) => ({ ...e, captcha: undefined }))
            }}
          />
          <span className="fb-code">{captcha}</span>
          <button type="button" aria-label="Đổi mã xác nhận" onClick={() => setCaptcha(newCaptcha())}>
            <ReloadOutlined />
          </button>
        </div>

        <div>
          <Checkbox
            checked={agree}
            onChange={(e) => {
              setAgree(e.target.checked)
              setErrors((current) => ({ ...current, agree: undefined }))
            }}
          >
            <span className="fb-web">
              Tôi cam kết thông tin phản ánh, kiến nghị là đúng sự thật và chịu trách nhiệm về nội dung đã gửi.
            </span>
            <span className="fb-mobile">Tôi cam kết thông tin phản ánh là đúng sự thật.</span>
          </Checkbox>
          {errors.agree && (
            <p className="app-field-error" role="alert">
              {errors.agree}
            </p>
          )}
        </div>

        <p className="fb-required">(*) Thông tin bắt buộc</p>

        <div className="fb-actions">
          <AppButton variant="secondary-text" className="fb-reset" label="Nhập lại" onClick={reset} />
          <AppButton
            variant="primary-outline"
            className="fb-preview"
            leadingIcon={<EyeOutlined />}
            label="Xem trước"
            onClick={() => setPreview(true)}
          />
          <AppButton type="submit" variant="danger" className="fb-send" label="Gửi phản ánh" />
        </div>
      </form>

      <AppModal
        open={preview}
        title="Xem trước phản ánh, kiến nghị"
        width={640}
        onCancel={() => setPreview(false)}
        cancelText="Đóng"
        submitText="Gửi phản ánh"
        onSubmit={submit}
      >
        <dl className="fb-summary">
          {[
            ['Họ và tên', values.name],
            ['Doanh nghiệp', values.company],
            ['Email', values.email],
            ['Số điện thoại', values.phone],
            ['Địa chỉ', values.address],
            ['Tiêu đề', values.title],
            ['Nội dung', values.content],
            ['Tệp đính kèm', files.map((f) => f.name).join(', ')],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          ))}
        </dl>
      </AppModal>
    </SectionCard>
  )
}
