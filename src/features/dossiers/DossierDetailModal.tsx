'use client'

/**
 * Hộp chi tiết hồ sơ: tab Chi tiết (Figma "Chi tiết hồ sơ", mục I–V) và tab Tiến trình (Figma "Tiến trình").
 * Tiêu đề và chân hộp đổi theo tab như hai khung Figma.
 * Dữ liệu mẫu: "Xem" không có tệp thật, "Xóa" chỉ bỏ dòng khỏi hộp đang mở.
 */

import { useState } from 'react'
import Link from 'next/link'
import { App, Popconfirm, Tabs } from '@/shared/components/ui/antd'
import { AppModal } from '@/shared/components/ui/AppModal'
import { STATUS_LABELS, StatusPill } from '@/features/dossiers/status'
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

  const progress = (
    <div className="dossier-progress">
      <p className="dossier-progress-summary">
        <span>Trạng thái hiện tại:</span>
        <StatusPill status={dossier.status} />
        <span>Ngày gửi: {dossier.sentAt || '—'}</span>
      </p>
      {dossier.timeline.length ? (
        <ol className="dossier-timeline">
          {dossier.timeline.map((event, i) => (
            <li key={event.title}>
              <span className="dossier-timeline-dot" aria-hidden>
                {i + 1}
              </span>
              <div className="dossier-timeline-card">
                <time>{event.at}</time>
                <strong>{event.title}</strong>
                <p>{event.note}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="dossiers-empty">Hồ sơ chưa được gửi nên chưa có tiến trình xử lý.</p>
      )}
    </div>
  )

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
          <strong>
            {tab === 'detail' ? 'THÔNG TIN HỒ SƠ' : 'TIẾN TRÌNH XỬ LÝ HỒ SƠ'} · {dossier.code}
          </strong>
          <small>{dossier.procedureTitle}</small>
        </div>
      }
      footer={
        <div className="application-actions">
          {tab === 'detail' ? (
            <>
              <button type="button" className="application-button" onClick={() => setTab('progress')}>
                Xem tiến trình
              </button>
              <button type="button" className="application-button is-primary" onClick={onClose}>
                Đóng
              </button>
            </>
          ) : (
            <>
              <button type="button" className="application-button" onClick={onClose}>
                Đóng
              </button>
              {/* Chỉ hồ sơ cần bổ sung mới có việc để làm: vào thẳng bước đính kèm. */}
              {dossier.status === 'supplement' && (
                <Link
                  href={`/thu-tuc-hanh-chinh/${dossier.procedureSlug}/nop-ho-so/thanh-phan-ho-so`}
                  className="application-button is-primary"
                >
                  Bổ sung tài liệu
                </Link>
              )}
            </>
          )}
        </div>
      }
    >
      <Tabs
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'detail', label: 'Chi tiết hồ sơ', children: <div className="dossier-modal-body">{content}</div> },
          { key: 'progress', label: 'Tiến trình xử lý hồ sơ', children: progress },
        ]}
      />
    </AppModal>
  )
}
