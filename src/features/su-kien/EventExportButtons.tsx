'use client'

/**
 * Nút "In danh sách" / "Kết xuất Excel" ở dải đầu trang danh sách sự kiện DN và Sự kiện của tôi (Figma 767:3246).
 * - In: window.print(); CSS @media print trong globals.css ẩn header/menu/bộ lọc/nút, chỉ in danh sách.
 * - Excel: tải .csv có BOM UTF-8 (Excel mở đúng tiếng Việt). ponytail: khi backend có API xuất .xlsx thì đổi sang link tải.
 * @param mine true: xuất các sự kiện doanh nghiệp đã đăng ký (kèm mã vé), false: mọi sự kiện.
 */

import { FileExcelOutlined, PrinterOutlined } from '@ant-design/icons'
import { AppButton } from '@/shared/components/ui/AppButton'
import { EVENT_MODE_LABELS, EVENT_STATUS_LABELS, formatEventTime, type EventItem } from '@/core/services/public-events'
import { downloadText } from '@/core/utils/helpers/calendar'
import { useRegistrations } from '@/features/su-kien/useRegistrations'

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`

export function EventExportButtons({ events, mine }: { events: EventItem[]; mine?: boolean }) {
  const registrations = useRegistrations()

  const exportCsv = () => {
    const head = ['Tên sự kiện', 'Thời gian', 'Địa điểm', 'Hình thức', 'Trạng thái', 'Ban tổ chức']
    const rows = mine
      ? registrations.flatMap((r) => {
          const e = events.find((x) => x.slug === r.slug)
          return e ? [[...rowOf(e), r.ticketCode, r.attendees.length, r.checkedInAt ?? '']] : []
        })
      : events.map(rowOf)
    const header = mine ? [...head, 'Mã vé', 'Số người', 'Check-in'] : head
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
    downloadText(mine ? 'su-kien-cua-toi.csv' : 'danh-sach-su-kien.csv', `﻿${csv}`, 'text/csv;charset=utf-8')
  }

  return (
    <div className="hero-actions">
      <AppButton variant="primary-outline" leadingIcon={<PrinterOutlined />} label="In danh sách" onClick={() => window.print()} />
      <AppButton variant="primary-outline" leadingIcon={<FileExcelOutlined />} label="Kết xuất Excel" onClick={exportCsv} />
    </div>
  )
}

function rowOf(e: EventItem): (string | number)[] {
  return [e.title, formatEventTime(e), e.location, EVENT_MODE_LABELS[e.mode], EVENT_STATUS_LABELS[e.status], e.organizer]
}
