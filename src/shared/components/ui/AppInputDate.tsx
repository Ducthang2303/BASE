'use client'

/**
 * Chọn ngày dùng chung (bản React của app-input-date bên quân huấn), dựng trên DatePicker antd + dayjs.
 * - type: datepicker, daterangepicker, monthpicker, yearpicker, yearrangepicker.
 * - value/onChange là CHUỖI để gửi thẳng lên API: "DD/MM/YYYY" (showTime: "DD/MM/YYYY HH:mm"),
 *   "DD/MM/YYYY - DD/MM/YYYY", "MM/YYYY", "YYYY", "YYYY - YYYY". Rỗng = "".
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
const SIZES = { sm: 'small', md: 'middle', lg: 'large' } as const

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
        onChange={(dates) =>
          onChange?.(
            dates?.[0] && dates[1] ? dates[0].format(format) + RANGE_SEPARATOR + dates[1].format(format) : '',
          )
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
        onChange={(date) => onChange?.(date ? date.format(format) : '')}
      />
    )
  }

  return (
    <FormField id={inputId} label={label} required={required} errorMessage={errorMessage}>
      {control}
    </FormField>
  )
}
