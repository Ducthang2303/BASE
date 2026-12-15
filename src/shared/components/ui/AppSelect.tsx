'use client'

/**
 * Select dùng chung (bản React của app-select bên quân huấn).
 * - options: { label, value, icon?, avatar?, disabled? }; multiple cho chọn nhiều.
 * - variant: default, icon-leading, avatar-leading, checkbox.
 * - showSearch: tìm KHÔNG DẤU theo label; showSelectAll: dòng "Chọn tất cả / Bỏ chọn tất cả" (khi multiple).
 * - Nhãn đang chọn có `title` = label nên bị cắt chữ vẫn xem được khi rê chuột.
 */

import { useId } from 'react'
import { CloseOutlined } from '@ant-design/icons'
import { Avatar, Checkbox, Select } from 'antd'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { FormField, type FieldProps } from '@/shared/components/ui/FormField'

export interface SelectOption<V = string | number> {
  label: string
  value: V
  icon?: React.ReactNode
  /** URL ảnh đại diện (variant="avatar-leading"). */
  avatar?: string
  disabled?: boolean
}

export type SelectVariant = 'default' | 'icon-leading' | 'avatar-leading' | 'checkbox'
const SIZES = { sm: 'small', md: 'middle', lg: 'large' } as const

export type AppSelectProps<V> = FieldProps & {
  id?: string
  options: SelectOption<V>[]
  /** multiple: mảng giá trị; ngược lại: một giá trị hoặc null. */
  value?: V | V[] | null
  onChange?: (value: V | V[] | null) => void
  placeholder?: string
  size?: keyof typeof SIZES
  variant?: SelectVariant
  multiple?: boolean
  allowClear?: boolean
  disabled?: boolean
  /** Tìm kiếm không dấu theo label. */
  showSearch?: boolean
  /** Thêm dòng "Chọn tất cả / Bỏ chọn tất cả" đầu danh sách (chỉ khi multiple). */
  showSelectAll?: boolean
  selectAllLabel?: string
  deselectAllLabel?: string
  /** Khi không có label hiển thị (vd select đặt cạnh select khác), để trình đọc màn hình biết đây là gì. */
  'aria-label'?: string
  /**
   * false: dropdown rộng theo nội dung thay vì bằng ô select, để lựa chọn dài không bị cắt
   * (thêm cho builder e-form, nơi các ô select hẹp).
   */
  popupMatchSelectWidth?: boolean
  /** Nội dung đứng trước giá trị trong ô (vd chữ "Bước" mờ). */
  prefix?: React.ReactNode
}

export function AppSelect<V extends string | number>({
  id,
  label,
  required,
  errorMessage,
  options,
  value,
  onChange,
  placeholder = 'Chọn',
  size = 'md',
  variant = 'default',
  multiple = false,
  allowClear = true,
  disabled,
  showSearch,
  showSelectAll,
  selectAllLabel = 'Chọn tất cả',
  deselectAllLabel = 'Bỏ chọn tất cả',
  'aria-label': ariaLabel,
  popupMatchSelectWidth,
  prefix,
}: AppSelectProps<V>) {
  const autoId = useId()
  const inputId = id ?? autoId
  const selected = multiple ? ((value as V[] | null | undefined) ?? []) : []
  const selectable = options.filter((o) => !o.disabled).map((o) => o.value)
  const allSelected = selectable.length > 0 && selectable.every((v) => selected.includes(v))
  const byValue = new Map(options.map((o) => [o.value, o]))

  const renderLabel = (o: SelectOption<V>, inDropdown: boolean) => (
    <span className="app-select-option">
      {inDropdown && variant === 'checkbox' && <Checkbox checked={selected.includes(o.value)} />}
      {variant === 'icon-leading' && o.icon}
      {variant === 'avatar-leading' && o.avatar && <Avatar src={o.avatar} size={20} alt="" />}
      <span title={o.label}>{o.label}</span>
    </span>
  )

  return (
    <FormField id={inputId} label={label} required={required} errorMessage={errorMessage}>
      <Select
        id={inputId}
        aria-label={ariaLabel}
        popupMatchSelectWidth={popupMatchSelectWidth}
        prefix={prefix}
        style={{ width: '100%' }}
        mode={multiple ? 'multiple' : undefined}
        size={SIZES[size]}
        status={errorMessage ? 'error' : undefined}
        placeholder={placeholder}
        // Nút xoá là dấu x nét mảnh (user 15/12): khi đã chọn, globals.css cho x hiện luôn thay chỗ mũi tên xuống.
        allowClear={allowClear && { clearIcon: <CloseOutlined /> }}
        disabled={disabled}
        options={options}
        value={multiple ? selected : (value ?? null)}
        onChange={(v) => onChange?.(v ?? null)}
        showSearch={
          showSearch && {
            filterOption: (input, option) => normalizeText(String(option?.label ?? '')).includes(normalizeText(input)),
          }
        }
        optionRender={(o) => renderLabel(o.data, true)}
        labelRender={(o) => {
          const opt = byValue.get(o.value as V)
          return opt ? renderLabel(opt, false) : o.label
        }}
        menuItemSelectedIcon={variant === 'checkbox' ? null : undefined}
        popupRender={(menu) =>
          multiple && showSelectAll && selectable.length > 0 ? (
            <>
              <button
                type="button"
                className="app-select-all"
                // mousedown + preventDefault: không làm mất focus khiến dropdown đóng
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChange?.(allSelected ? [] : selectable)}
              >
                {allSelected ? deselectAllLabel : selectAllLabel}
              </button>
              {menu}
            </>
          ) : (
            menu
          )
        }
      />
    </FormField>
  )
}
