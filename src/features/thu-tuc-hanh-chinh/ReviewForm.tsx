'use client'

/**
 * Bước "Kiểm tra hồ sơ" (Figma "Kiểm tra hồ sơ"): Tóm tắt hồ sơ → xem đầy đủ → Xác nhận gửi → thao tác.
 * - Dữ liệu đọc từ bản nháp của bước 1 và 2 (draft.ts).
 * - ponytail: mã xác nhận sinh ngay trên trình duyệt, chỉ đúng giao diện, KHÔNG chống được bot;
 *   khi có backend thì lấy mã/ảnh từ máy chủ và kiểm tra ở máy chủ.
 * - "Gửi hồ sơ": kiểm tra hợp lệ → hộp "Xác nhận gửi hồ sơ" (Figma "Xác nhận gửi").
 *   Chưa có máy chủ nhận hồ sơ: xác nhận xong chuyển sang trang kết quả mẫu (bước 4).
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReloadOutlined } from '@ant-design/icons'
import { App, Input } from '@/shared/components/ui/antd'
import { AppModal } from '@/shared/components/ui/AppModal'
import { COMPANY_FIELDS, SCALE_FIELDS, SUPPORTS } from '@/features/thu-tuc-hanh-chinh/ApplicationForm'
import { REQUIRE_VALIDATION, declaredKey, draftKey, loadFiles, type AttachedFiles } from '@/features/thu-tuc-hanh-chinh/draft'
import type { AttachmentGroup } from '@/core/types/procedure'

type Draft = Record<string, unknown> & { supports?: { selected?: boolean; detail?: string }[] }

// Bỏ các ký tự dễ nhầm (0/O, 1/l/I).
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
const newCode = () =>
  Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')

const text = (value: unknown) => (typeof value === 'string' && value ? value : '—')

function readDraft(slug: string): Draft {
  try {
    return JSON.parse(localStorage.getItem(draftKey(slug)) ?? '{}')
  } catch {
    return {}
  }
}

export function ReviewForm({
  slug,
  procedureTitle,
  audience,
  groups,
  declarationHref,
  attachmentHref,
}: {
  slug: string
  procedureTitle: string
  audience: string
  groups: AttachmentGroup[]
  declarationHref: string
  attachmentHref: string
}) {
  const { message } = App.useApp()
  const router = useRouter()
  const [data, setData] = useState<{ draft: Draft; files: AttachedFiles; declared: boolean; date: string }>({
    draft: {},
    files: {},
    declared: false,
    date: '—',
  })
  const [code, setCode] = useState('')
  const [answer, setAnswer] = useState('')
  const [confirming, setConfirming] = useState(false)
  const { draft, files, declared, date } = data

  useEffect(() => {
    // Đọc sau khi mount: server không có localStorage, và mã ngẫu nhiên sẽ lệch giữa server và client.
    loadFiles(slug)
      .catch(() => ({}))
      .then((saved) => {
        setData({
          draft: readDraft(slug),
          files: saved,
          declared: !!localStorage.getItem(declaredKey(slug)),
          date: new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        })
        setCode(newCode())
      })
  }, [slug])

  const refreshCode = () => {
    setCode(newCode())
    setAnswer('')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!REQUIRE_VALIDATION) {
      setConfirming(true)
    } else if (!declared) {
      message.error('Vui lòng hoàn thành tờ khai ở bước 1')
    } else if (!code || answer.trim().toLowerCase() !== code.toLowerCase()) {
      message.error('Mã xác nhận không đúng')
      refreshCode()
    } else {
      setConfirming(true)
    }
  }

  const send = () => {
    setConfirming(false)
    router.push(`${declarationHref}/ket-qua`)
  }

  const summary = [
    { label: 'Tên thủ tục', value: procedureTitle },
    { label: 'Đối tượng đăng ký', value: audience },
    { label: 'Tên doanh nghiệp', value: text(draft.companyName) },
    { label: 'Mã số doanh nghiệp/Mã số thuế', value: text(draft.taxCode) },
    {
      label: 'Trạng thái kiểm tra hồ sơ',
      value: (
        <span className={`attach-badge${declared ? '' : ' is-pending'}`}>
          {declared ? 'Đã hoàn thành kiểm tra' : 'Chưa hoàn thành'}
        </span>
      ),
    },
    { label: 'Số tài liệu đã đính kèm', value: `${Object.keys(files).length} tài liệu đã đính kèm` },
    { label: 'Quy mô doanh nghiệp', value: text(draft.companySize) },
    { label: 'Ngày lập', value: date },
  ]
  const declaredFields = [
    ...COMPANY_FIELDS.map((f) => ({ label: f.label, value: text(draft[f.name]) })),
    {
      label: 'Phụ nữ sở hữu từ 51% vốn điều lệ',
      value: draft.womenOwned === 'yes' ? 'Có' : draft.womenOwned === 'no' ? 'Không' : '—',
    },
    { label: 'Tên người quản lý điều hành', value: text(draft.managerName) },
    ...SCALE_FIELDS.map((f) => ({ label: f.label, value: text(draft[f.name]) })),
    ...SUPPORTS.flatMap((title, i) =>
      draft.supports?.[i]?.selected ? [{ label: title, value: text(draft.supports[i].detail) }] : [],
    ),
  ]
  const documentCount = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <form onSubmit={submit} noValidate>
      <details className="application-section" open>
        <summary>
          <h2>Tóm tắt hồ sơ</h2>
        </summary>
        <div className="application-section-body">
          <dl className="summary-grid review-grid">
            {summary.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          {!declared && (
            <p className="review-warning">
              Tờ khai chưa hoàn thành. <Link href={declarationHref}>Quay lại bước 1</Link>
            </p>
          )}
        </div>
      </details>

      <p className="review-hint">
        Tài liệu được kiểm tra theo nhóm hỗ trợ đã lựa chọn. Xem chi tiết danh mục và các chứng từ tương ứng ở phần mở
        rộng bên dưới.
      </p>

      <details className="review-more">
        <summary>Xem đầy đủ thông tin kê khai và {documentCount} mục tài liệu theo hồ sơ nguồn</summary>
        <div>
          <h3>Thông tin kê khai</h3>
          <dl>
            {declaredFields.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          {groups.map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              <ol>
                {group.items.map((item) => (
                  <li key={item.id}>
                    {item.name}
                    <strong>
                      {item.declaration ? (declared ? 'Đã kê khai' : 'Chưa kê khai') : (files[item.id]?.name ?? 'Chưa đính kèm')}
                    </strong>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </details>

      <details className="application-section" open>
        <summary>
          <h2>Xác nhận gửi hồ sơ</h2>
        </summary>
        <div className="application-section-body review-captcha">
          <p>
            Tôi xác nhận những thông tin đã kê khai ở trên là đúng sự thật và chịu trách nhiệm trước pháp luật về lời khai
            trên.
          </p>
          <label htmlFor="captcha" className="application-label">
            Mã xác nhận <span className="app-field-required">*</span>
          </label>
          <div>
            <Input
              id="captcha"
              className="application-input"
              placeholder="Nhập mã xác nhận"
              autoComplete="off"
              maxLength={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            <output aria-label="Mã xác nhận cần nhập">{code}</output>
            <button type="button" aria-label="Đổi mã khác" onClick={refreshCode}>
              <ReloadOutlined />
            </button>
          </div>
        </div>
      </details>

      <div className="application-actions review-actions">
        <Link href={attachmentHref} className="application-button">
          ← Quay lại
        </Link>
        <button
          type="button"
          className="application-button"
          onClick={() => message.success('Hồ sơ đã được lưu nháp trên trình duyệt này')}
        >
          Lưu nháp
        </button>
        <button type="submit" className="application-button is-primary">
          Gửi hồ sơ
        </button>
      </div>
      <AppModal
        open={confirming}
        title={<span className="review-confirm-title">Xác nhận gửi hồ sơ</span>}
        width={520}
        className="review-confirm-modal"
        cancelText="Hủy"
        submitText="Xác nhận gửi"
        onCancel={() => setConfirming(false)}
        onSubmit={send}
      >
        <div className="review-confirm">
          <p>Bạn có chắc chắn muốn gửi hồ sơ đề nghị hỗ trợ doanh nghiệp nhỏ và vừa theo nội dung đã kê khai?</p>
          <p>Hệ thống sẽ ghi nhận thời gian gửi và chuyển hồ sơ tới cơ quan tiếp nhận</p>
        </div>
      </AppModal>
    </form>
  )
}
