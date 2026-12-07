'use client'

/**
 * Chọn ngày dùng chung (bản React của app-input-date bên quân huấn), dựng trên DatePicker antd + dayjs.
 * - type: datepicker, daterangepicker, monthpicker, yearpicker, yearrangepicker.
 * - value/onChange là CHUỖI để gửi thẳng lên API: "DD/MM/YYYY" (showTime: "DD/MM/YYYY HH:mm"),
 *   "DD/MM/YYYY - DD/MM/YYYY", "MM/YYYY", "YYYY", "YYYY - YYYY". Rỗng = "".
 * - Gõ tay rồi tự chuyển sang ngày, như date-format / date-range-format.directive bên quân huấn:
 *   datepicker: "1/2/2024", "01022024" (có giờ: "1/2/2024 8:30", "010220240830"), đọc khi rời ô (parseTyped);
 *   daterangepicker: "1/2/2024", "01022024" (TYPED_RANGE_FORMATS).
 *   month/year picker giữ cách nhập mặc định của antd (gõ đúng "MM/YYYY", "YYYY").
 */

import { useId } from 'react'
import { DatePicker } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { FormField, type FieldProps } from '@/shared/components/ui/FormField'

dayjs.extend(customParseFormat)

export type AppInputDateType = 'datepicker' | 'daterangepicker' | 'monthpicker' | 'yearpicker' | 'yearrangepicker'

const FORMAT: Record<AppInputDateType, string> = {
  datepicker: 'DD/MM/YYYY',
  daterangepicker: 'DD/MM/YYYY',
  monthpicker: 'MM/YYYY',
  yearpicker: 'YYYY',
  yearrangepicker: 'YYYY',
}
const RANGE_SEPARATOR = ' - '
/**
 * Range ngày: dùng danh sách format của antd (format đầu để hiển thị) thay vì tự parse khi blur như ô đơn:
 * khi chữ ô "Từ ngày" không hợp lệ theo format, antd giữ focus ở lại ô đó (không cho sang ô "Đến ngày"),
 * nên antd phải tự hiểu được chữ đã gõ. Vì vậy range KHÔNG kéo ngày tràn về cuối tháng (31/02 vẫn là sai).
 */
const TYPED_RANGE_FORMATS = ['DD/MM/YYYY', 'D/M/YYYY', 'DDMMYYYY']
const SIZES = { sm: 'small', md: 'middle', lg: 'large' } as const

/**
 * Đọc chữ người dùng gõ tay thành ngày (theo date-format.directive của quân huấn).
 * antd chỉ nhận chuỗi đúng y format ("01/02/2024"); gõ "1/2/2024" hay "01022024" thì antd bỏ qua
 * và xoá chữ khi blur, nên tự parse ở đây. Nhận:
 * - "D/M/YYYY" hoặc "D/M/YYYY H:mm" (có/không số 0 đứng đầu);
 * - chỉ số: "DDMMYYYY", có giờ thì "DDMMYYYYHHmm".
 * Ngày vượt số ngày của tháng thì kéo về ngày cuối (31/02/2024 → 29/02/2024), giờ > 23 → 23,
 * phút > 59 → 59: giống quân huấn, để gõ nhầm vẫn ra ngày gần đúng thay vì mất trắng.
 * Tháng ngoài 1–12, năm ngoài 1000–9999 hoặc chữ không đọc được → null (giữ giá trị cũ).
 */
function parseTyped(text: string, withTime: boolean): Dayjs | null {
  const slash = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/)
  const digits = text.replace(/\D/g, '')
  let parts: string[] | null = null
  if (slash) parts = slash.slice(1, 6)
  else if (/^[\d\s]+$/.test(text) && digits.length >= 8) {
    // Chỉ lấy giờ từ dãy số khi ô có giờ; ô chỉ ngày thì 8 số đầu là đủ.
    parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)]
    if (withTime && digits.length >= 12) parts.push(digits.slice(8, 10), digits.slice(10, 12))
  }
  if (!parts) return null

  const [day, month, year, hour = 0, minute = 0] = parts.map((p) => Number(p ?? 0))
  if (month < 1 || month > 12 || year < 1000 || year > 9999) return null
  const first = dayjs(new Date(year, month - 1, 1))
  return first
    .date(Math.min(Math.max(day, 1), first.daysInMonth()))
    .hour(withTime ? Math.min(hour, 23) : 0)
    .minute(withTime ? Math.min(minute, 59) : 0)
}

export type AppInputDateProps = FieldProps & {
  id?: string
  type?: AppInputDateType
  /**
   * Giá trị là chuỗi, giống bản quân huấn:
   * datepicker "DD/MM/YYYY" (showTime: "DD/MM/YYYY HH:mm"), daterangepicker "DD/MM/YYYY - DD/MM/YYYY",
   * monthpicker "MM/YYYY", yearpicker "YYYY", yearrangepicker "YYYY - YYYY". Rỗng = "".
   */
  value?: string | null
  onChange?: (value: string) => void
  placeholder?: string | [string, string]
  size?: keyof typeof SIZES
  disabled?: boolean
  showTime?: boolean
  disabledDate?: (date: Dayjs) => boolean
}

export function AppInputDate({
  id,
  label,
  required,
  errorMessage,
  type = 'datepicker',
  value,
  onChange,
  placeholder,
  size = 'md',
  disabled,
  showTime,
  disabledDate,
}: AppInputDateProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const format = type === 'datepicker' && showTime ? 'DD/MM/YYYY HH:mm' : FORMAT[type]
  const parse = (s?: string) => {
    const d = s ? dayjs(s.trim(), format, true) : null
    return d?.isValid() ? d : null
  }
  const common = {
    id: inputId,
    format,
    size: SIZES[size],
    disabled,
    disabledDate,
    status: errorMessage ? ('error' as const) : undefined,
    style: { width: '100%' },
  }
  // Chỉ báo onChange khi chuỗi thật sự đổi: blur ra khỏi ô mà không sửa gì (chữ vẫn là giá trị cũ)
  // thì không gọi lại, tránh màn danh sách gọi API lọc thừa (lỗi đã gặp bên quân huấn, 2026-10-16).
  const emit = (next: string) => {
    if (next !== (value ?? '')) onChange?.(next)
  }
  // Chữ gõ tay → ngày; ngày bị disabledDate chặn coi như không hợp lệ (antd cũng không cho chọn).
  const typedDate = (text: string) => {
    const d = parseTyped(text, !!showTime)
    return d && !disabledDate?.(d) ? d : null
  }

  const isRange = type === 'daterangepicker' || type === 'yearrangepicker'
  let control: React.ReactNode
  if (isRange) {
    const [start, end] = (value ?? '').split(RANGE_SEPARATOR).map(parse)
    control = (
      <DatePicker.RangePicker
        {...common}
        picker={type === 'yearrangepicker' ? 'year' : 'date'}
        placeholder={Array.isArray(placeholder) ? placeholder : ['Từ ngày', 'Đến ngày']}
        value={start && end ? [start, end] : null}
        format={type === 'daterangepicker' ? TYPED_RANGE_FORMATS : format}
        onChange={(dates) =>
          emit(dates?.[0] && dates[1] ? dates[0].format(format) + RANGE_SEPARATOR + dates[1].format(format) : '')
        }
      />
    )
  } else {
    control = (
      <DatePicker
        {...common}
        picker={type === 'monthpicker' ? 'month' : type === 'yearpicker' ? 'year' : 'date'}
        showTime={showTime ? { format: 'HH:mm' } : false}
        placeholder={(Array.isArray(placeholder) ? placeholder[0] : placeholder) ?? format}
        value={parse(value ?? undefined)}
        onChange={(date) => emit(date ? date.format(format) : '')}
        onBlur={(e) => {
          // Theo date-format.directive (quân huấn): đọc chữ gõ tay khi rời ô, không format từng phím
          // (format khi đang gõ làm nhảy con trỏ). Month/year picker để antd tự xử lý.
          if (type !== 'datepicker' || !(e.target instanceof HTMLInputElement)) return
          const text = e.target.value.trim()
          if (!text) return emit('')
          const d = typedDate(text)
          // Gõ sai thì không làm gì: antd tự trả chữ về giá trị cũ.
          if (d) emit(d.format(format))
        }}
      />
    )
  }

  return (
    <FormField id={inputId} label={label} required={required} errorMessage={errorMessage}>
      {control}
    </FormField>
  )
}
