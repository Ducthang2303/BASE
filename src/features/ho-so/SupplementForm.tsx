'use client'

/**
 * Khối "III. Tài liệu cần bổ sung" + nút thao tác (Figma "Bổ sung tài liệu").
 * Dữ liệu mẫu, chưa có API: tệp chỉ nằm trên trang, "Gửi" chỉ báo thành công rồi về danh sách hồ sơ.
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { REQUIRE_VALIDATION } from '@/core/utils/constants/validation'
import { App } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import type { DossierDetail } from '@/core/types/dossier'

const MAX_SIZE_MB = 10
const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png'

export function SupplementForm({
  code,
  documents,
}: {
  code: string
  documents: DossierDetail['supplement']['documents']
}) {
  const { message } = App.useApp()
  const router = useRouter()
  const [files, setFiles] = useState<Record<string, File | undefined>>({})

  const attach = (id: string, input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = '' // chọn lại đúng tệp vừa bỏ vẫn nhận
    if (!file) return
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      message.error(`"${file.name}" vượt quá ${MAX_SIZE_MB}MB`)
      return
    }
    setFiles((current) => ({ ...current, [id]: file }))
  }

  const submit = () => {
    // Tài liệu yêu cầu "theo trường hợp" nên không bắt đủ cả hai, nhưng không cho gửi rỗng.
    if (REQUIRE_VALIDATION && !Object.values(files).some(Boolean)) {
      message.error('Vui lòng chọn ít nhất một tệp đính kèm')
      return
    }
    message.success(`Đã gửi bổ sung tài liệu cho hồ sơ ${code}`)
    router.push('/ho-so-cua-toi')
  }

  return (
    <>
      <details className="application-section" open>
        <summary>
          <h2>III. Tài liệu cần bổ sung</h2>
        </summary>
        <div className="application-section-body">
          <div className="supplement-table-box">
            <table className="data-table supplement-table">
              <caption>Tài liệu cần bổ sung</caption>
              <thead>
                <tr>
                  <th scope="col">STT</th>
                  <th scope="col">Tên thành phần hồ sơ</th>
                  <th scope="col">Tệp đính kèm</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc, i) => {
                  const file = files[doc.id]
                  return (
                    <tr key={doc.id}>
                      <td>{i + 1}</td>
                      <td>
                        <strong>{doc.name}</strong>
                        <small>{doc.hint}</small>
                      </td>
                      <td>
                        {file && <span className="attach-name">{file.name}</span>}
                        <label className="attach-button supplement-pick">
                          {file ? 'Đổi tệp' : '+  Chọn tệp đính kèm'}
                          <input
                            type="file"
                            accept={ACCEPT}
                            aria-label={`Đính kèm: ${doc.name}`}
                            onChange={(e) => attach(doc.id, e.target)}
                          />
                        </label>
                        {file && (
                          <AppButton
                            variant="danger-link"
                            className="supplement-remove"
                            label="Bỏ tệp"
                            onClick={() => setFiles((current) => ({ ...current, [doc.id]: undefined }))}
                          />
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </details>

      <div className="application-actions">
        <Link href="/ho-so-cua-toi" className="application-button">
          ← Quay lại hồ sơ của tôi
        </Link>
        <AppButton className="application-button is-primary" label="Gửi bổ sung tài liệu" onClick={submit} />
      </div>
    </>
  )
}
