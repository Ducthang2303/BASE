/**
 * Kiểu dữ liệu hồ sơ đã tạo/đã gửi, dùng cho dossiers.ts và trang /ho-so-cua-toi.
 */

export type DossierStatus = 'draft' | 'pending' | 'supplement' | 'received'

export type Dossier = {
  code: string
  procedureTitle: string
  /** Slug thủ tục, để mở lại các bước nộp hồ sơ khi sửa. */
  procedureSlug: string
  audience: string
  submitter: string
  createdAt: string
  /** Chuỗi rỗng khi chưa gửi. */
  sentAt: string
  status: DossierStatus
}

export type DossierDetail = {
  method: string
  applicant: { label: string; value: string }[]
  business: { label: string; value: string }[]
  documents: { name: string; hint?: string; file: string }[]
}
