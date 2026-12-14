/**
 * Kiểu dữ liệu thủ tục hành chính, dùng cho procedures.ts và các trang /thu-tuc-hanh-chinh.
 */

export type Procedure = {
  slug: string
  title: string
}

/** Một dòng trong bảng đính kèm ở bước "Thành phần hồ sơ". */
export type AttachmentItem = {
  /** Mã cố định, dùng làm khoá khi lưu tệp. */
  id: string
  name: string
  hint?: string
  /** Tờ khai điền ở bước 1, không tải tệp. */
  declaration?: boolean
}

export type AttachmentGroup = {
  title: string
  note?: string
  items: AttachmentItem[]
}

/** Kết quả gửi hồ sơ hiển thị ở bước 4. */
export type SubmissionResult = {
  failed: boolean
  heading: string
  message: string
  outcome: string
  code: string
  submitter: string
  sentAt: string
  status: string
  note: string
  response: string
}

export type ProcedureDetail = Procedure & {
  /** Tên đầy đủ dùng ở trang chi tiết (dài hơn tên trên thẻ danh sách). */
  fullTitle: string
  /** Tiêu đề trang nộp hồ sơ (Figma viết gọn hơn fullTitle). */
  applicationTitle: string
  attachments: AttachmentGroup[]
  updatedAt: string
  summary: { label: string; value: string }[]
  steps: string[]
  /** Mỗi dòng: Hình thức, Thời hạn, Mô tả. */
  methods: string[][]
  /** Mỗi dòng: Tên giấy tờ, Mẫu đơn/tờ khai, Cách nộp (STT đánh theo thứ tự). */
  documents: { title: string; rows: string[][] }[]
  /** Mỗi dòng: Tên văn bản, Mã văn bản. */
  legalBases: string[][]
  agency: string
  result: string
}
