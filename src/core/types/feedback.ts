/** Kiểu dữ liệu phản ánh, kiến nghị, dùng cho feedback.ts và trang /phan-anh-kien-nghi. */

export type FeedbackInput = {
  name: string
  company: string
  email: string
  phone: string
  address: string
  title: string
  content: string
}

export type FeedbackStat = {
  label: string
  value: string
  tone: 'ink' | 'blue' | 'purple' | 'green'
}

export type FeedbackStatus = 'pending' | 'processing' | 'done' | 'rejected'

export type FeedbackItem = {
  /** `PA-YYYY-NNNNN` */
  code: string
  title: string
  content: string
  /** Ngày gửi `DD/MM/YYYY`. */
  date: string
  status: FeedbackStatus
  /** Có trả lời mới mà người gửi chưa xem. */
  isNew?: boolean
  reply?: { by: string; date: string; text: string }
}

/** Trạng thái phía quản trị có thêm bước "Đã tiếp nhận". */
export type AdminFeedbackStatus = FeedbackStatus | 'received'

export type AdminFeedback = {
  code: string
  title: string
  content: string
  sender: string
  company: string
  email: string
  phone: string
  address: string
  field: string
  agency: string
  /** `DD/MM/YYYY` */
  sentDate: string
  sentTime: string
  deadline: string
  status: AdminFeedbackStatus
  attachment: { name: string; size: string }
}
