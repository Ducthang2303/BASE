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
