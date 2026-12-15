/**
 * Tạo và tải tệp lịch .ics cho nút "Thêm vào lịch" (trang chi tiết, popup đăng ký thành công).
 * .ics mở được bằng Google Calendar, Outlook, Lịch iOS/Android; không cần API của bên nào.
 * Chỉ gọi downloadIcs phía client (dùng document).
 */

import type { EventItem } from '@/core/services/public-events'

/** "18/12/2026" + "08:30" -> "20261218T083000" (giờ địa phương, kèm TZID Asia/Ho_Chi_Minh). */
function icsDate(date: string, time: string) {
  const [d, m, y] = date.split('/')
  return `${y}${m}${d}T${time.replace(':', '')}00`
}

// RFC 5545: escape \ ; , và xuống dòng trong giá trị chữ.
const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

export function buildIcs(e: Pick<EventItem, 'slug' | 'title' | 'summary' | 'date' | 'endDate' | 'time' | 'location'>, url: string) {
  const [start, end] = e.time.split('–').map((s) => s.trim())
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CongDNNVV//Su kien//VI',
    'BEGIN:VEVENT',
    `UID:${e.slug}@congdn`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${icsDate(e.date, start)}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${icsDate(e.endDate ?? e.date, end)}`,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(`${e.summary}\n${url}`)}`,
    `LOCATION:${esc(e.location)}`,
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/** Tải tệp xuống trình duyệt (dùng cho .ics và .csv). */
export function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  a.click()
  URL.revokeObjectURL(href)
}

export function downloadIcs(e: Parameters<typeof buildIcs>[0], url: string) {
  downloadText(`${e.slug}.ics`, buildIcs(e, url), 'text/calendar;charset=utf-8')
}
