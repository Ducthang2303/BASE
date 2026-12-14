'use client'

/**
 * Hộp "Thông tin hồ sơ" (Figma "Chi tiết hồ sơ"): tab Chi tiết (mục I–V) và tab Tiến trình.
 * Dữ liệu mẫu: "Xem" không có tệp thật, "Xóa" chỉ bỏ dòng khỏi hộp đang mở.
 * ponytail: Figma không vẽ tab Tiến trình → dựng danh sách mốc đơn giản từ ngày tạo/gửi.
 */

import { useState } from 'react'
import { App, Popconfirm, Tabs } from '@/shared/components/ui/antd'
import { AppModal } from '@/shared/components/ui/AppModal'
import { STATUS_LABELS } from '@/features/dossiers/status'
import type { Dossier, DossierDetail } from '@/core/types/dossier'

const RESULT_NOTES: Record<Dossier['status'], string> = {
  draft: 'Hồ sơ đang ở trạng thái nháp, chưa được gửi.',
  pending: 'Hồ sơ đang chờ cơ quan tiếp nhận kiểm tra.',
  supplement: 'Hồ sơ đang được yêu cầu bổ sung tài liệu. Xem nội dung chi tiết trong lịch sử xử lý.',
  received: 'Hồ sơ đã được cơ quan tiếp nhận.',
}

function Info({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="summary-grid review-grid">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Chỉ render khi đang mở một hồ sơ; đặt key theo mã để trạng thái bên trong không dính giữa các hồ sơ. */
export function DossierDetailModal({
  dossier,
  detail,
  onClose,
}: {
  dossier: Dossier
  detail: DossierDetail
  onClose: () => void
}) {
  const { message } = App.useApp()
  const [tab, setTab] = useState('detail')
  const [documents, setDocuments] = useState(detail.documents)

  const events = [
    { date: dossier.createdAt, text: 'Tạo hồ sơ' },
    ...(dossier.sentAt
      ? [
          { date: dossier.sentAt, text: 'Gửi hồ sơ trực tuyến' },
          { date: dossier.sentAt, text: `Trạng thái hiện tại: ${STATUS_LABELS[dossier.status]}` },
        ]
      : []),
  ]

  const content = (
    <>
      <h3 className="dossier-heading">I. Thông tin hồ sơ</h3>
      <Info
        items={[
          { label: 'Mã hồ sơ', value: dossier.code },
          { label: 'Trạng thái', value: STATUS_LABELS[dossier.status] },
          { label: 'Tên thủ tục', value: dossier.procedureTitle },
          { label: 'Hình thức', value: detail.method },
          { label: 'Ngày tạo', value: dossier.createdAt },
          { label: 'Ngày gửi', value: dossier.sentAt || '—' },
        ]}
      />
      <h3 className="dossier-heading">II. Thông tin người nộp</h3>
      <Info items={detail.applicant} />
      <h3 className="dossier-heading">III. Thông tin hộ kinh doanh và nhu cầu tư vấn</h3>
      <Info items={detail.business} />
      <h3 className="dossier-heading">IV. Thành phần hồ sơ</h3>
      <table className="data-table dossier-documents">
        <caption>Thành phần hồ sơ</caption>
        <thead>
          <tr>
            <th scope="col">STT</th>
            <th scope="col">Tên thành phần hồ sơ</th>
            <th scope="col">Đính kèm tên tệp</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, i) => (
            <tr key={doc.file}>
              <td data-label="STT">{i + 1}</td>
              <td data-label="Thành phần">
                <span>
                  <strong>{doc.name}</strong>
                  {doc.hint && <small>{doc.hint}</small>}
                </span>
              </td>
              <td data-label="Tên tệp">
                <b>{doc.file}</b>
              </td>
              <td data-label="Thao tác">
                <span className="dossier-doc-actions">
                  <button type="button" onClick={() => message.info('Dữ liệu mẫu, không có tệp thật')}>
                    Xem
                  </button>
                  <Popconfirm
                    title={`Xóa ${doc.file}?`}
                    okText="Xóa"
                    cancelText="Không"
                    onConfirm={() => setDocuments((list) => list.filter((d) => d.file !== doc.file))}
                  >
                    <button type="button" className="is-danger">
                      Xóa
                    </button>
                  </Popconfirm>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="dossier-heading">V. Kết quả tiếp nhận</h3>
      <p className="dossier-note">{RESULT_NOTES[dossier.status]}</p>
    </>
  )

  return (
    <AppModal
      open
      onCancel={onClose}
      width={860}
      title={
        <div className="dossier-modal-title">
          <strong>THÔNG TIN HỒ SƠ · {dossier.code}</strong>
          <small>{dossier.procedureTitle}</small>
        </div>
      }
      footer={
        <div className="application-actions">
          <button
            type="button"
            className="application-button"
            onClick={() => setTab(tab === 'detail' ? 'progress' : 'detail')}
          >
            {tab === 'detail' ? 'Xem tiến trình' : 'Xem chi tiết'}
          </button>
          <button type="button" className="application-button is-primary" onClick={onClose}>
            Đóng
          </button>
        </div>
      }
    >
      <Tabs
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'detail', label: 'Chi tiết hồ sơ', children: <div className="dossier-modal-body">{content}</div> },
          {
            key: 'progress',
            label: 'Tiến trình xử lý hồ sơ',
            children: (
              <ol className="dossier-timeline">
                {events.map((event) => (
                  <li key={event.text}>
                    <time>{event.date}</time>
                    <span>{event.text}</span>
                  </li>
                ))}
              </ol>
            ),
          },
        ]}
      />
    </AppModal>
  )
}
