'use client'

/**
 * Bảng đính kèm tài liệu (bước 2) theo các khối A/B/C và "form-actions" trong Figma.
 * - Dòng tờ khai lấy trạng thái từ bước 1 (không tải tệp).
 * - Tệp chỉ nằm trên trình duyệt; bấm "Lưu nháp" thì giữ lại cho lần sau (xem draft.ts).
 * - "Tiếp theo": đã kê khai tờ khai thì lưu tệp và sang bước "Kiểm tra hồ sơ".
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { App, Popconfirm } from '@/shared/components/ui/antd'
import { REQUIRE_VALIDATION, declaredKey, draftKey, loadFiles, saveFiles, type AttachedFiles } from '@/features/thu-tuc-hanh-chinh/draft'
import type { AttachmentGroup, AttachmentItem } from '@/core/types/procedure'

const MAX_SIZE_MB = 10
const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png'

/** PDF và ảnh mở tab mới; loại khác trình duyệt không xem được thì tải về. */
function openFile(file: File) {
  const url = URL.createObjectURL(file)
  if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
    window.open(url, '_blank')
  } else {
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function AttachmentForm({
  slug,
  groups,
  declarationHref,
}: {
  slug: string
  groups: AttachmentGroup[]
  declarationHref: string
}) {
  const { message } = App.useApp()
  const router = useRouter()
  const [files, setFiles] = useState<AttachedFiles>({})
  const [declared, setDeclared] = useState(false)

  useEffect(() => {
    // Trình duyệt chặn lưu trữ: coi như chưa có nháp.
    loadFiles(slug)
      .catch(() => ({}))
      .then((saved) => {
        setFiles(saved)
        setDeclared(!!localStorage.getItem(declaredKey(slug)))
      })
  }, [slug])

  const attach = (id: string, input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = '' // chọn lại đúng tệp vừa xoá vẫn nhận
    if (!file) return
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      message.error(`"${file.name}" vượt quá ${MAX_SIZE_MB}MB`)
      return
    }
    setFiles((current) => ({ ...current, [id]: file }))
  }

  const remove = (id: string) =>
    setFiles((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)))

  const removeDeclaration = () => {
    localStorage.removeItem(draftKey(slug))
    localStorage.removeItem(declaredKey(slug))
    setDeclared(false)
  }

  const save = async () => {
    try {
      await saveFiles(slug, files)
      message.success('Đã lưu nháp trên trình duyệt này')
    } catch {
      message.error('Không lưu được bản nháp')
    }
  }

  const next = async () => {
    if (REQUIRE_VALIDATION && !declared) {
      message.error('Vui lòng hoàn thành tờ khai ở bước 1')
      return
    }
    try {
      await saveFiles(slug, files)
      router.push(`${declarationHref}/kiem-tra-ho-so`)
    } catch {
      message.error('Không lưu được tệp đính kèm')
    }
  }

  const fileCell = (item: AttachmentItem) => {
    if (item.declaration) {
      return (
        <>
          <span className={`attach-badge${declared ? '' : ' is-pending'}`}>{declared ? 'Đã kê khai' : 'Chưa kê khai'}</span>
          <Link href={declarationHref} className="attach-link">
            Xem / sửa tờ khai
          </Link>
        </>
      )
    }
    const file = files[item.id]
    return (
      <>
        {file && <span className="attach-name">{file.name}</span>}
        <label className="attach-button">
          {file ? 'Đổi tệp' : 'Chọn tệp đính kèm ＋'}
          <input
            type="file"
            accept={ACCEPT}
            aria-label={`Đính kèm: ${item.name}`}
            onChange={(e) => attach(item.id, e.target)}
          />
        </label>
      </>
    )
  }

  const actionCell = (item: AttachmentItem) => (
    <span className="attach-actions">
      {item.declaration ? (
        <>
          {/* ponytail: chưa có màn xem chi tiết tờ khai nên nút xem chưa dẫn đi đâu (không có onClick); sửa tờ khai vẫn qua link "Xem / sửa tờ khai". */}
          <button type="button" className="attach-view" aria-label="Xem tờ khai">
            <EyeOutlined />
          </button>
          <Popconfirm title="Xóa nội dung tờ khai đã nhập?" okText="Xóa" cancelText="Không" onConfirm={removeDeclaration}>
            <button type="button" className="attach-delete" aria-label="Xóa tờ khai" disabled={!declared}>
              <DeleteOutlined />
            </button>
          </Popconfirm>
        </>
      ) : (
        <>
          <button
            type="button"
            className="attach-view"
            aria-label={`Xem tệp: ${item.name}`}
            disabled={!files[item.id]}
            onClick={() => openFile(files[item.id])}
          >
            <EyeOutlined />
          </button>
          <button
            type="button"
            className="attach-delete"
            aria-label={`Xóa tệp: ${item.name}`}
            disabled={!files[item.id]}
            onClick={() => remove(item.id)}
          >
            <DeleteOutlined />
          </button>
        </>
      )}
    </span>
  )

  return (
    <>
      {groups.map((group) => (
        <details key={group.title} className="application-section" open>
          <summary>
            <h2>{group.title}</h2>
          </summary>
          <div className="application-section-body">
            {group.note && <p className="attach-note">{group.note}</p>}
            <table className="data-table attach-table">
              <caption>{group.title}</caption>
              <thead>
                <tr>
                  <th scope="col">STT</th>
                  <th scope="col">Tên thành phần hồ sơ</th>
                  <th scope="col">Đính kèm tên tệp</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {group.items.map((item, i) => (
                  <tr key={item.id}>
                    <td data-label="STT">{i + 1}</td>
                    <td data-label="Thành phần">
                      <span>
                        <strong>{item.name}</strong>
                        {item.hint && <small>{item.hint}</small>}
                      </span>
                    </td>
                    <td data-label="Tệp đính kèm">
                      <span>{fileCell(item)}</span>
                    </td>
                    <td data-label="Thao tác">{actionCell(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ))}

      <div className="application-actions">
        <Link href={declarationHref} className="application-button">
          ← Quay lại
        </Link>
        <button type="button" className="application-button" onClick={save}>
          Lưu nháp
        </button>
        <button type="button" className="application-button is-primary" onClick={next}>
          Tiếp theo: Kiểm tra hồ sơ →
        </button>
      </div>
    </>
  )
}
