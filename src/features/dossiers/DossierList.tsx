'use client'

/**
 * Trang "Hồ sơ của tôi" (Figma "Tra cứu hồ sơ của tôi"): cột tài khoản + bộ lọc + bảng hồ sơ.
 * Dữ liệu mẫu nhận từ Server Component: lọc và xóa chỉ diễn ra trên trang, tải lại là về như cũ.
 * Cột tài khoản nằm ở DossierAccountAside, dùng chung với trang bổ sung tài liệu.
 */

import { useState } from 'react'
import Link from 'next/link'
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons'
import { Popconfirm } from '@/shared/components/ui/antd'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { DossierAccountAside } from '@/features/dossiers/DossierAccountAside'
import { DossierDetailModal } from '@/features/dossiers/DossierDetailModal'
import { STATUS_LABELS, StatusPill, supplementHref } from '@/features/dossiers/status'
import type { Dossier, DossierDetail, DossierStatus } from '@/core/types/dossier'

const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value: value as DossierStatus, label }))

export function DossierList({
  initialDossiers,
  detail,
  children,
}: {
  initialDossiers: Dossier[]
  detail: DossierDetail
  /** Tiêu đề trang, render từ Server Component. */
  children: React.ReactNode
}) {
  const [dossiers, setDossiers] = useState(initialDossiers)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<DossierStatus | null>(null)
  // Bộ lọc chỉ áp dụng khi bấm "Tìm kiếm".
  const [filter, setFilter] = useState<{ keyword: string; status: DossierStatus | null }>({ keyword: '', status: null })
  const [viewing, setViewing] = useState<Dossier | null>(null)

  const needle = normalizeText(filter.keyword.trim())
  const rows = dossiers.filter(
    (d) =>
      (!filter.status || d.status === filter.status) &&
      normalizeText(`${d.code} ${d.procedureTitle}`).includes(needle),
  )

  /** Nháp: điền lại từ bước 1; cần bổ sung: sang trang bổ sung tài liệu (không kê khai lại). */
  const editHref = (d: Dossier) => {
    if (d.status === 'draft') return `/thu-tuc-hanh-chinh/${d.procedureSlug}/nop-ho-so`
    return d.status === 'supplement' ? supplementHref(d.code) : null
  }

  return (
    <div className="dossiers-layout">
      <DossierAccountAside
        total={dossiers.length}
        supplement={dossiers.filter((d) => d.status === 'supplement').length}
      />

      <div className="dossiers-main">
        {children}

        <form
          className="dossiers-filter"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            setFilter({ keyword, status })
          }}
        >
          <AppInput
            label="Mã hồ sơ / Tên thủ tục"
            placeholder="Nhập mã hồ sơ hoặc tên thủ tục"
            size="lg"
            value={keyword}
            onChange={setKeyword}
          />
          <AppSelect
            label="Trạng thái hồ sơ"
            placeholder="Tất cả trạng thái"
            size="lg"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value as DossierStatus | null)}
          />
          <button type="submit" className="application-button is-primary">
            Tìm kiếm
          </button>
        </form>

        <h2>Danh sách hồ sơ</h2>
        <div className="dossiers-table-box">
          <table className="data-table dossiers-table">
            <caption>Danh sách hồ sơ</caption>
            <thead>
              <tr>
                {['Mã hồ sơ', 'Tên thủ tục', 'Đối tượng', 'Người nộp', 'Ngày tạo', 'Ngày gửi', 'Trạng thái', 'Thao tác'].map(
                  (column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const href = editHref(d)
                return (
                  <tr key={d.code}>
                    <td data-label="Mã hồ sơ">
                      <button type="button" className="dossiers-code" onClick={() => setViewing(d)}>
                        {d.code}
                      </button>
                    </td>
                    <td data-label="Tên thủ tục">{d.procedureTitle}</td>
                    <td data-label="Đối tượng">{d.audience}</td>
                    <td data-label="Người nộp">{d.submitter}</td>
                    <td data-label="Ngày tạo">{d.createdAt}</td>
                    <td data-label="Ngày gửi">{d.sentAt || '—'}</td>
                    <td data-label="Trạng thái">
                      <span>
                        <StatusPill status={d.status} />
                      </span>
                    </td>
                    <td data-label="Thao tác">
                      <span className="attach-actions">
                        <button type="button" className="attach-view" aria-label={`Xem ${d.code}`} onClick={() => setViewing(d)}>
                          <EyeOutlined />
                        </button>
                        {href && (
                          <Link href={href} className="dossiers-edit" aria-label={`Sửa ${d.code}`}>
                            <EditOutlined />
                          </Link>
                        )}
                        <Popconfirm
                          title={`Xóa hồ sơ ${d.code}?`}
                          okText="Xóa"
                          cancelText="Không"
                          onConfirm={() => setDossiers((list) => list.filter((item) => item.code !== d.code))}
                        >
                          <button type="button" className="attach-delete" aria-label={`Xóa ${d.code}`}>
                            <DeleteOutlined />
                          </button>
                        </Popconfirm>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="dossiers-empty">Không tìm thấy hồ sơ phù hợp.</p>}
        </div>
      </div>

      {viewing && <DossierDetailModal key={viewing.code} dossier={viewing} detail={detail} onClose={() => setViewing(null)} />}
    </div>
  )
}
