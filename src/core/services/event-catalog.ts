/**
 * Dữ liệu mẫu cho các menu con của "Quản lý sự kiện" (Figma "Sự kiện · Biên tập viên · Menu con"):
 * doanh nghiệp tham dự, đơn vị tổ chức, hình thức tổ chức, thẻ sự kiện.
 * Dùng ở features/su-kien/CompanyList.tsx và EventCatalogs.tsx.
 * ponytail: dữ liệu cứng trả bản sao; có API thì gọi qua `api` (core/services/api.ts), giữ chữ ký hàm.
 */

import type { EventCompany, EventFormatItem, EventOrganizer, EventTag } from '@/core/types/event'

/**
 * Bảng màu thẻ (Figma "Màu hiển thị", đúng thứ tự ô chọn). bg = nền chip tên thẻ, lấy đúng mã Figma
 * (không pha màu tự động: color-mix 12% ra sắc khác Figma).
 */
export const TAG_COLORS: Record<string, { hex: string; bg: string; label: string }> = {
  blue: { hex: '#1458a8', bg: '#e7f2fc', label: 'Xanh dương' },
  green: { hex: '#1d8a5b', bg: '#e7f6ee', label: 'Xanh lá' },
  orange: { hex: '#9a6200', bg: '#fff4e0', label: 'Cam' },
  gray: { hex: '#5d738f', bg: '#eef2f6', label: 'Xám' },
  red: { hex: '#c8102e', bg: '#fdecee', label: 'Đỏ' },
  purple: { hex: '#6b3fb5', bg: '#f1ecfb', label: 'Tím' },
  teal: { hex: '#0e7c77', bg: '#e3f6f5', label: 'Xanh ngọc' },
  pink: { hex: '#b42367', bg: '#fce9f2', label: 'Hồng' },
}

export const ORGANIZER_TYPES = [
  'Cơ quan quản lý nhà nước',
  'Cơ quan địa phương',
  'Hiệp hội, tổ chức',
  'Đơn vị sự nghiệp',
  'Tổ chức nghiên cứu',
]

const ORGANIZERS: EventOrganizer[] = [
  { id: 'dv01', code: 'DV01', name: 'Cục Phát triển doanh nghiệp tư nhân và kinh tế tập thể', type: 'Cơ quan quản lý nhà nước', contact: 'Phòng Hỗ trợ DNNVV', phone: '024 3xxx xxxx', status: 'active', events: 24 },
  { id: 'dv02', code: 'DV02', name: 'Sở Tài chính tỉnh Bình Dương (minh hoạ)', type: 'Cơ quan địa phương', contact: 'Phòng Doanh nghiệp', phone: '0274 3xxx xxx', status: 'active', events: 6 },
  { id: 'dv03', code: 'DV03', name: 'Hiệp hội Doanh nghiệp nhỏ và vừa (minh hoạ)', type: 'Hiệp hội, tổ chức', contact: 'Ban Hội viên', phone: '024 3xxx xxxx', status: 'active', events: 9 },
  { id: 'dv04', code: 'DV04', name: 'Trung tâm Hỗ trợ DNNVV phía Nam (minh hoạ)', type: 'Đơn vị sự nghiệp', contact: 'Phòng Đào tạo', phone: '028 3xxx xxxx', status: 'active', events: 11 },
  { id: 'dv05', code: 'DV05', name: 'Viện Nghiên cứu kinh tế số (minh hoạ)', type: 'Tổ chức nghiên cứu', contact: 'Văn phòng Viện', phone: '024 3xxx xxxx', status: 'inactive', events: 0 },
]

const FORMATS: EventFormatItem[] = [
  { id: 'ht01', code: 'HT01', name: 'Trực tiếp', description: 'Tổ chức tại địa điểm cụ thể; DN check-in bằng mã QR tại sự kiện', order: '1', requires: ['location', 'qr'], status: 'active', events: 31 },
  { id: 'ht02', code: 'HT02', name: 'Trực tuyến', description: 'Tổ chức qua nền tảng họp trực tuyến; ghi nhận tham dự theo đường dẫn', order: '2', requires: ['link'], status: 'active', events: 12 },
  { id: 'ht03', code: 'HT03', name: 'Kết hợp (trực tiếp và trực tuyến)', description: 'Có cả địa điểm và đường dẫn tham dự trực tuyến', order: '3', requires: ['location', 'link', 'qr'], status: 'active', events: 5 },
]

const TAGS: EventTag[] = [
  { id: 't1', name: 'Chuyển đổi số', slug: 'chuyen-doi-so', color: 'blue', status: 'active', events: 14 },
  { id: 't2', name: 'Chuỗi cung ứng', slug: 'chuoi-cung-ung', color: 'teal', status: 'active', events: 9 },
  { id: 't3', name: 'Tài chính – tín dụng', slug: 'tai-chinh-tin-dung', color: 'green', status: 'active', events: 8 },
  { id: 't4', name: 'Thuế, hải quan', slug: 'thue-hai-quan', color: 'orange', status: 'active', events: 6 },
  { id: 't5', name: 'Khởi nghiệp sáng tạo', slug: 'khoi-nghiep-sang-tao', color: 'purple', status: 'active', events: 5 },
  { id: 't6', name: 'Thương mại điện tử', slug: 'thuong-mai-dien-tu', color: 'pink', status: 'active', events: 4 },
  { id: 't7', name: 'Xúc tiến thương mại 2024', slug: 'xuc-tien-thuong-mai-2024', color: 'gray', status: 'inactive', events: 0 },
]

const H = {
  cung: { event: 'Diễn đàn kết nối chuỗi cung ứng dệt may 2026', date: '10/12/2026', format: 'offline' },
  thue: { event: 'Hội nghị đối thoại chính sách thuế, hải quan', date: '25/11/2026', format: 'hybrid' },
  cds: { event: 'Tập huấn chuyển đổi số cho DNNVV', date: '05/11/2026', format: 'online' },
  tindung: { event: 'Toạ đàm tiếp cận vốn tín dụng xanh', date: '18/10/2026', format: 'offline' },
  tmdt: { event: 'Tập huấn Thương mại điện tử xuyên biên giới', date: '15/10/2026', format: 'online' },
  khoinghiep: { event: 'Hội thảo khởi nghiệp sáng tạo vùng', date: '20/12/2026', format: 'offline' },
} as const

const COMPANIES: EventCompany[] = [
  {
    id: 'an-phu', name: 'Công ty CP Công nghệ An Phú', taxCode: '01098xxxxx', province: 'Hà Nội', industry: 'Phần mềm, CNTT',
    history: [
      { ...H.cung, status: 'checkin', checkinAt: '08:12' },
      { ...H.thue, status: 'checkin', checkinAt: '13:41' },
      { ...H.cds, status: 'attended' },
      { ...H.tindung, status: 'absent' },
      { ...H.khoinghiep, status: 'registered' },
    ],
  },
  {
    id: 'hoa-binh', name: 'Công ty TNHH May mặc Hoà Bình (minh hoạ)', taxCode: '03127xxxxx', province: 'TP. Hồ Chí Minh', industry: 'Dệt may',
    history: [
      { ...H.cung, status: 'checkin', checkinAt: '08:11' },
      { ...H.thue, status: 'attended' },
      { ...H.cds, status: 'attended' },
    ],
  },
  {
    id: 'linh-chi', name: 'HKD Thời trang Linh Chi', taxCode: '80234xxxxx', province: 'Bình Dương', industry: 'Thời trang',
    history: [
      { ...H.cung, status: 'checkin', checkinAt: '08:20' },
      { ...H.tmdt, status: 'attended' },
      { ...H.cds, status: 'absent' },
      { ...H.tindung, status: 'attended' },
    ],
  },
  {
    id: 'nam-viet', name: 'Công ty CP Phụ liệu Nam Việt (minh hoạ)', taxCode: '03189xxxxx', province: 'Long An', industry: 'Phụ liệu dệt may',
    history: [
      { ...H.thue, status: 'checkin', checkinAt: '08:24' },
      { ...H.cds, status: 'attended' },
      { ...H.tmdt, status: 'absent' },
      { ...H.tindung, status: 'absent' },
      { ...H.khoinghiep, status: 'registered' },
    ],
  },
  {
    id: 'tan-phat', name: 'Công ty TNHH Giày da Tân Phát (minh hoạ)', taxCode: '37005xxxxx', province: 'Đồng Nai', industry: 'Da giày',
    history: [
      { ...H.tmdt, status: 'attended' },
      { ...H.tindung, status: 'absent' },
      { ...H.khoinghiep, status: 'registered' },
    ],
  },
  {
    id: 'minh-long', name: 'Công ty TNHH Bao bì Minh Long (minh hoạ)', taxCode: '01077xxxxx', province: 'Hà Nội', industry: 'Bao bì',
    history: [{ ...H.khoinghiep, status: 'registered' }],
  },
]

export const getOrganizers = () => ORGANIZERS.map((o) => ({ ...o }))
export const getFormats = () => FORMATS.map((f) => ({ ...f, requires: [...f.requires] }))
export const getTags = () => TAGS.map((t) => ({ ...t }))
export const getCompanies = () => COMPANIES.map((c) => ({ ...c }))

/** Đã tham dự = check-in hoặc ghi nhận tham dự; đăng ký chưa diễn ra không tính vào mẫu số tỷ lệ. */
export const hasAttended = (s: string) => s === 'checkin' || s === 'attended'
