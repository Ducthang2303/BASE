/**
 * Kiểu dữ liệu quản lý sự kiện (Figma "Sự kiện · Biên tập viên"): sự kiện, chương trình, doanh nghiệp tham dự,
 * bài tổng hợp. Dùng ở core/services/events.ts và features/su-kien/*.
 * Chuỗi ngày giờ để sẵn dạng hiển thị (dd/mm/yyyy) vì dữ liệu đang là mẫu; có API thì đổi sang ISO + format lúc render.
 */

/** Vòng đời sự kiện: Nháp → Chờ phê duyệt → (Từ chối | Đã phê duyệt · chờ đăng) → Đã đăng tải → Đã diễn ra. */
export type EventStatus = 'draft' | 'pending' | 'rejected' | 'approved' | 'published' | 'finished'

/** Trạng thái bài tổng hợp sau sự kiện. */
export type SummaryStatus = 'none' | 'draft' | 'pending' | 'approved' | 'published'

export type EventFormat = 'offline' | 'online' | 'hybrid'

/** Sự kiện đã đăng tải: sắp / đang diễn ra (đã kết thúc thì status = finished). */
export type EventPhase = 'upcoming' | 'ongoing'

export interface EventAgendaItem {
  time: string
  content: string
  speaker: string
}

export interface EventDocument {
  name: string
  size: string
}

/** Một dòng "Lịch sử xử lý"; tone tô màu chấm trên dòng thời gian. */
export interface EventHistoryItem {
  action: string
  at: string
  by: string
  tone: 'success' | 'primary' | 'danger' | 'muted'
}

export interface EventAttendeePerson {
  name: string
  role: string
  /** Giờ check-in; trống = chưa check-in. */
  checkinAt?: string
  checkinNote?: string
}

export interface EventAttendee {
  id: string
  company: string
  taxCode: string
  province: string
  registeredAt: string
  reminderSentAt?: string
  people: EventAttendeePerson[]
  /** Sau khi huỷ đăng ký thì không tính vào danh sách tham dự. */
  cancelled?: boolean
}

export interface EventSummaryPost {
  title: string
  lead: string
  author: string
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[]
  documents: EventDocument[]
  /** Trống khi bài còn chờ duyệt. */
  approvedAt?: string
  approvedBy?: string
  slug: string
  /** Số ảnh / tệp đính kèm bài (Figma "12 ảnh · 3 tệp" ở màn kiểm duyệt). */
  photos?: number
}

/**
 * Yêu cầu đang chờ Kiểm duyệt nội dung xử lý. Áp cho sự kiện khi status = pending,
 * cho bài tổng hợp khi summary = pending (một sự kiện không chờ duyệt cả hai cùng lúc nên dùng chung một trường).
 */
export interface EventReviewRequest {
  by: string
  at: string
  /** Hạn xử lý dd/mm/yyyy. */
  due: string
  /** Số ngày quá hạn; ponytail: để sẵn trong dữ liệu mẫu, có API thì tính từ due lúc render phía client. */
  overdue?: number
  /** Lần đầu gửi hay gửi lại sau khi bị từ chối. */
  resubmit?: boolean
}

/** Phần chung của 3 danh mục (đơn vị tổ chức, hình thức, thẻ): đang gắn sự kiện thì không xoá được. */
export interface EventCatalogBase {
  id: string
  name: string
  status: 'active' | 'inactive'
  /** Số sự kiện đang dùng danh mục này. */
  events: number
}

export interface EventOrganizer extends EventCatalogBase {
  code: string
  type: string
  contact?: string
  phone?: string
  email?: string
  website?: string
  address?: string
  note?: string
}

export interface EventFormatItem extends EventCatalogBase {
  code: string
  description?: string
  order?: string
  /** Yêu cầu khi tạo sự kiện: 'location' | 'link' | 'qr'. */
  requires: string[]
}

export interface EventTag extends EventCatalogBase {
  slug: string
  /** Khoá màu trong TAG_COLORS (core/services/event-catalog.ts). */
  color: string
  description?: string
}

/** Một lần doanh nghiệp đăng ký sự kiện (hộp thoại "Lịch sử tham dự sự kiện"). */
export interface CompanyAttendance {
  event: string
  date: string
  format: EventFormat
  status: 'checkin' | 'attended' | 'absent' | 'registered'
  checkinAt?: string
}

/** Doanh nghiệp tham dự, gộp qua mọi sự kiện (màn "Danh sách doanh nghiệp tham dự"). */
export interface EventCompany {
  id: string
  name: string
  taxCode: string
  province: string
  industry: string
  history: CompanyAttendance[]
}

export interface EventItem {
  id: string
  title: string
  organizer: string
  /** "08:30 – 11:30 · Thứ Sáu, 18/12/2026"; trống = chưa xác định. */
  timeText?: string
  /** Ngày bắt đầu dd/mm/yyyy (lọc theo khoảng thời gian, ô ngày trên bài tổng hợp). */
  startDate?: string
  location?: string
  format: EventFormat
  status: EventStatus
  phase?: EventPhase
  summary: SummaryStatus
  type: string
  field: string
  audience: string
  coordinator: string
  capacity: number
  perCompany?: number
  deadline: string
  checkinNote: string
  description: string
  agenda: EventAgendaItem[]
  documents: EventDocument[]
  /** Số doanh nghiệp / người đăng ký và đã check-in. */
  registered: number
  registeredPeople?: number
  checkedIn?: number
  checkedInPeople?: number
  views?: number
  updatedAt: string
  history: EventHistoryItem[]
  attendees?: EventAttendee[]
  /** Lượt check-in theo khung giờ (biểu đồ cột trong tab Doanh nghiệp tham dự). */
  checkinSlots?: { label: string; count: number }[]
  summaryPost?: EventSummaryPost
  /** Số liệu sau sự kiện cho bài tổng hợp. */
  questions?: number
  petitions?: number
  review?: EventReviewRequest
}
