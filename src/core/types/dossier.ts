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
  /** Các mốc xử lý, cũ trước mới sau; rỗng khi hồ sơ còn nháp. */
  timeline: DossierEvent[]
}

export type DossierEvent = {
  /** `DD/MM/YYYY HH:mm` */
  at: string
  title: string
  note: string
}

export type DossierDetail = {
  method: string
  applicant: { label: string; value: string }[]
  business: { label: string; value: string }[]
  documents: { name: string; hint?: string; file: string }[]
  /** Yêu cầu của cán bộ, dùng cho trang bổ sung tài liệu. */
  supplement: {
    note: string
    documents: { id: string; name: string; hint: string }[]
  }
}
