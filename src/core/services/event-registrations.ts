/**
 * Đăng ký tham dự sự kiện của doanh nghiệp đang đăng nhập (Figma 767:3898 popup đăng ký, 767:4154 Sự kiện của tôi).
 * ponytail: chưa có API/đăng nhập thật → lưu localStorage, có sẵn 3 đăng ký mẫu theo Figma; khi có backend
 * chỉ viết lại file này (getRegistrations/registerEvent gọi api), giữ nguyên kiểu và tên hàm.
 * Chỉ dùng phía client (đọc localStorage); server luôn thấy SEED (getServerRegistrations) để HTML khớp lúc hydrate.
 */

import { canRegister, todayString, type EventItem } from '@/core/services/public-events'

export type Attendee = { name: string; position: string; email: string; phone: string }

export type Registration = {
  slug: string
  ticketCode: string
  attendees: Attendee[]
  /** DD/MM/YYYY */
  registeredAt: string
  /** "08:12, 25/11/2026" khi đã check-in. */
  checkedInAt?: string
  note?: string
  remind?: boolean
}

/** Doanh nghiệp của tài khoản đang đăng nhập (mẫu theo Figma header "Công ty CP Công nghệ An Phú"). */
export const CURRENT_COMPANY = { name: 'Công ty CP Công nghệ An Phú', taxCode: '01098xxxxx' }

/** Tối đa người tham dự / doanh nghiệp (Figma: "tối đa 3 người/doanh nghiệp"). */
export const MAX_ATTENDEES = 3

const person = (name: string): Attendee => ({ name, position: 'Giám đốc', email: 'lienhe@anphu.vn', phone: '0912345678' })

const SEED: Registration[] = [
  {
    slug: 'dien-dan-ket-noi-chuoi-cung-ung-det-may-da-giay',
    ticketCode: 'SK-2612-00031',
    attendees: [person('Nguyễn Minh An'), person('Trần Thu Hà')],
    registeredAt: '01/12/2026',
  },
  {
    slug: 'tap-huan-lap-ke-hoach-tai-chinh-cho-dnnvv',
    ticketCode: 'SK-2612-00102',
    attendees: [person('Nguyễn Minh An')],
    registeredAt: '03/12/2026',
  },
  {
    slug: 'hoi-nghi-doi-thoai-thao-go-kho-khan-ve-thue-hai-quan',
    ticketCode: 'SK-2611-00044',
    attendees: [person('Nguyễn Minh An')],
    registeredAt: '18/11/2026',
    checkedInAt: '08:12, 25/11/2026',
  },
]

const STORAGE_KEY = 'event-registrations'
const CHANGE_EVENT = 'event-registrations-change'

// Cache theo chuỗi localStorage: useSyncExternalStore cần getSnapshot trả cùng tham chiếu khi dữ liệu không đổi.
let cachedRaw: string | null | undefined
let cached: Registration[] = SEED

export function getRegistrations(): Registration[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cached = raw ? (JSON.parse(raw) as Registration[]) : SEED
    } catch {
      cached = SEED
    }
  }
  return cached
}

export const getServerRegistrations = () => SEED

export function subscribeRegistrations(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  // Tab khác đăng ký thì tab này cũng cập nhật.
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export class RegistrationError extends Error {}

/**
 * Đăng ký tham dự. Ném RegistrationError khi hết hạn/hết chỗ/đã đăng ký (popup lỗi Figma 767:4138).
 * Kiểm tra dữ liệu nhập (bắt buộc, email, SĐT) làm ở form trước khi gọi.
 */
export function registerEvent(
  event: EventItem,
  input: { attendees: Attendee[]; note?: string; remind?: boolean },
): Registration {
  const list = getRegistrations()
  if (list.some((r) => r.slug === event.slug)) throw new RegistrationError('Doanh nghiệp đã đăng ký sự kiện này.')
  const today = todayString()
  if (!canRegister(event, today)) throw new RegistrationError('Sự kiện đã hết hạn đăng ký hoặc hết chỗ.')
  if (event.registered + input.attendees.length > event.capacity)
    throw new RegistrationError(`Sự kiện chỉ còn ${event.capacity - event.registered} chỗ.`)
  const [, mm, yyyy] = event.date.split('/')
  const registration: Registration = {
    slug: event.slug,
    // Mã vé theo mẫu Figma "SK-2612-00075": năm tháng sự kiện + số thứ tự đăng ký.
    ticketCode: `SK-${yyyy.slice(2)}${mm}-${String(event.registered + 1).padStart(5, '0')}`,
    attendees: input.attendees,
    registeredAt: today,
    note: input.note,
    remind: input.remind,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([registration, ...list]))
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return registration
}

/**
 * Mã check-in của sự kiện (in trên mã QR đặt tại điểm check-in), mẫu Figma "CHK-SK2612-A1":
 * năm tháng sự kiện + điểm check-in A1. ponytail: một điểm check-in/sự kiện; có backend thì server cấp mã.
 */
export function checkInCode(event: Pick<EventItem, 'date'>) {
  const [, mm, yyyy] = event.date.split('/')
  return `CHK-SK${yyyy.slice(2)}${mm}-A1`
}

export class CheckInError extends Error {}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Check-in bằng mã QR / mã nhập tay (Figma 767:4423). Ném CheckInError (popup lỗi 767:4490) khi chưa đăng ký,
 * sự kiện không đang diễn ra, hoặc mã không thuộc sự kiện. Đã check-in rồi thì trả lại đăng ký cũ (không ghi đè giờ).
 */
export function checkInEvent(event: EventItem, code: string): Registration {
  const list = getRegistrations()
  const reg = list.find((r) => r.slug === event.slug)
  if (!reg) throw new CheckInError('Tài khoản doanh nghiệp chưa đăng ký tham dự sự kiện này.')
  if (event.status !== 'dang-dien-ra') throw new CheckInError('Sự kiện chưa đến hoặc đã hết thời gian check-in.')
  if (code.trim().toUpperCase() !== checkInCode(event))
    throw new CheckInError('Mã QR không hợp lệ cho sự kiện bạn đang tham dự. Vui lòng kiểm tra lại mã vé.')
  if (reg.checkedInAt) return reg
  const now = new Date()
  const checked: Registration = {
    ...reg,
    checkedInAt: `${pad(now.getHours())}:${pad(now.getMinutes())}, ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.map((r) => (r.slug === event.slug ? checked : r))))
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return checked
}
