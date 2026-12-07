'use client'

/**
 * Chọn ngày dùng chung (bản React của app-input-date bên quân huấn), dựng trên DatePicker antd + dayjs.
 * - type: datepicker, daterangepicker, monthpicker, yearpicker, yearrangepicker.
 * - value/onChange là CHUỖI để gửi thẳng lên API: "DD/MM/YYYY" (showTime: "DD/MM/YYYY HH:mm"),
 *   "DD/MM/YYYY - DD/MM/YYYY", "MM/YYYY", "YYYY", "YYYY - YYYY". Rỗng = "".
 * - Màn cảm ứng (điện thoại, app): datepicker / monthpicker / yearpicker mở WheelDatePicker (bảng trượt
 *   từ đáy, cuộn cột Ngày / Tháng / Năm như app điện thoại), vì lịch antd bật bàn phím che mất lịch.
 *   Giá trị ra vào vẫn cùng định dạng chuỗi như trên. `disabledDate` không áp dụng trên bánh xe.
 *   Kiểu khoảng vẫn dùng lịch antd nhưng không bật bàn phím (inputReadOnly).
 */

import { useId, useState } from 'react'
import { CalendarOutlined } from '@ant-design/icons'
import { DatePicker, Input } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { FormField, type FieldProps } from '@/shared/components/ui/FormField'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { WheelDatePicker, type WheelColumns } from '@/shared/components/ui/WheelDatePicker'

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
  const touch = useIsTouch()
  const [wheelOpen, setWheelOpen] = useState(false)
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
  const wheel: WheelColumns | null =
    type === 'datepicker' ? (showTime ? 'datetime' : 'date') : type === 'monthpicker' ? 'month' : type === 'yearpicker' ? 'year' : null
  let control: React.ReactNode
  if (touch && wheel) {
    // Ô chỉ đọc (không bật bàn phím) để bấm mở bánh xe; hiển thị cùng định dạng chuỗi của component.
    const current = parse(value ?? undefined)
    control = (
      <>
        <Input
          id={inputId}
          readOnly
          size={SIZES[size]}
          disabled={disabled}
          status={errorMessage ? 'error' : undefined}
          aria-required={required || undefined}
          aria-haspopup="dialog"
          value={current ? current.format(format) : ''}
          placeholder={(Array.isArray(placeholder) ? placeholder[0] : placeholder) ?? format}
          suffix={<CalendarOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
          onClick={() => !disabled && setWheelOpen(true)}
        />
        <WheelDatePicker
          open={wheelOpen}
          title={label ?? 'Chọn ngày'}
          columns={wheel}
          value={current}
          onConfirm={(d) => onChange?.(d.format(format))}
          onClear={current ? () => onChange?.('') : undefined}
          onClose={() => setWheelOpen(false)}
        />
      </>
    )
  } else if (isRange) {
    const [start, end] = (value ?? '').split(RANGE_SEPARATOR).map(parse)
    control = (
      <DatePicker.RangePicker
        {...common}
        // Cảm ứng: không bật bàn phím (bàn phím che mất lịch), chỉ chọn trên lịch.
        inputReadOnly={touch}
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
        inputReadOnly={touch}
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
