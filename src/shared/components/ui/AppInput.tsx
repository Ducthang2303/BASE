'use client'

/**
 * Ô nhập liệu dùng chung (bản React của app-input bên quân huấn).
 * - Controlled: value + onChange(value: string); dùng được trong <Form.Item>.
 * - type: text, password (có nút hiện/ẩn), email, number, search, tel, url,
 *   link (tiền tố http://), money (chọn tiền tệ), phone (chọn mã quốc gia), unit (chọn đơn vị), action (nút bên phải).
 * - label / required / errorMessage qua FormField; clearable hiện nút x.
 */

import { useId } from 'react'
import { Input, Select, Space, type InputProps } from 'antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { FormField, type FieldProps } from '@/shared/components/ui/FormField'

export type AppInputType =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'
  | 'link'
  | 'money'
  | 'phone'
  | 'unit'
  | 'action'

export interface CountryCode {
  code: string
  dialCode: string
  flag?: string
}

const NATIVE_TYPE: Partial<Record<AppInputType, string>> = {
  link: 'url',
  phone: 'tel',
  money: 'text',
  unit: 'text',
  action: 'text',
}
const SIZES = { sm: 'small', md: 'middle', lg: 'large' } as const

export type AppInputProps = FieldProps &
  Omit<InputProps, 'type' | 'size' | 'value' | 'onChange' | 'prefix' | 'status'> & {
    type?: AppInputType
    size?: keyof typeof SIZES
    value?: string
    /** Nhận thẳng chuỗi (không phải event), dùng được với Form.Item. */
    onChange?: (value: string) => void
    leadingIcon?: React.ReactNode
    /** Bật nút x xoá nhanh. */
    clearable?: boolean
    /** type="link" */
    prefix?: string
    /** type="unit" */
    unit?: string
    unitOptions?: string[]
    onUnitChange?: (unit: string) => void
    /** type="unit" không có unitOptions: hiện đơn vị là chữ trong ô (suffix) thay vì ô xám bên cạnh (Figma màn sự kiện). */
    unitInside?: boolean
    /** type="money" */
    currency?: string
    currencyOptions?: string[]
    onCurrencyChange?: (currency: string) => void
    /** type="phone" */
    country?: string
    countryOptions?: CountryCode[]
    onCountryChange?: (country: CountryCode) => void
    /** type="action": nút bên phải, bấm thì nhận giá trị hiện tại. */
    actionLabel?: string
    actionIcon?: React.ReactNode
    onAction?: (value: string) => void
  }

/** Dropdown nhỏ gắn bên cạnh input; không có lựa chọn thì chỉ hiện chữ. */
function Addon<T extends string>({
  value,
  options,
  onChange,
  disabled,
}: {
  value: T
  options: { label: string; value: T }[]
  onChange?: (value: T) => void
  disabled?: boolean
}) {
  if (!options.length) return <Space.Addon>{value}</Space.Addon>
  return (
    <Select
      value={value}
      options={options}
      onChange={onChange}
      disabled={disabled}
      popupMatchSelectWidth={false}
    />
  )
}

export function AppInput({
  id,
  label,
  required,
  errorMessage,
  type = 'text',
  size = 'md',
  value,
  onChange,
  leadingIcon,
  clearable,
  maxLength = 255,
  autoComplete = 'off',
  prefix = 'http://',
  unit = 'cm',
  unitOptions = [],
  onUnitChange,
  unitInside,
  currency = 'VND',
  currencyOptions = [],
  onCurrencyChange,
  country = 'VN',
  countryOptions = [],
  onCountryChange,
  actionLabel = 'Sao chép',
  actionIcon,
  onAction,
  disabled,
  ...rest
}: AppInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const common = {
    ...rest,
    id: inputId,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value),
    size: SIZES[size],
    status: errorMessage ? ('error' as const) : undefined,
    disabled,
    maxLength,
    autoComplete,
    'aria-required': required || undefined,
  }

  let control: React.ReactNode
  if (type === 'password') {
    control = <Input.Password {...common} />
  } else {
    const input = (
      <Input {...common} type={NATIVE_TYPE[type] ?? type} prefix={leadingIcon} allowClear={clearable} />
    )
    const dialCode = countryOptions.find((c) => c.code === country)?.dialCode ?? '+84'
    switch (type) {
      case 'link':
        control = (
          <Space.Compact block>
            <Space.Addon>{prefix}</Space.Addon>
            {input}
          </Space.Compact>
        )
        break
      case 'phone':
        control = (
          <Space.Compact block>
            <Addon
              value={country}
              disabled={disabled}
              options={countryOptions.map((c) => ({ value: c.code, label: `${c.flag ?? ''} ${c.code} ${c.dialCode}`.trim() }))}
              onChange={(code) => {
                const picked = countryOptions.find((c) => c.code === code)
                if (picked) onCountryChange?.(picked)
              }}
            />
            <Space.Addon>{dialCode}</Space.Addon>
            {input}
          </Space.Compact>
        )
        break
      case 'unit':
        // Đơn vị cố định nằm trong ô: không cần Space.Compact (chỉ áp khi không có danh sách đơn vị để chọn).
        if (unitInside && !unitOptions.length) {
          control = (
            <Input
              {...common}
              type="text"
              prefix={leadingIcon}
              allowClear={clearable}
              suffix={<span className="app-input-unit">{unit}</span>}
            />
          )
          break
        }
      // falls through
      case 'money': {
        const isUnit = type === 'unit'
        const options = (isUnit ? unitOptions : currencyOptions).map((o) => ({ value: o, label: o }))
        control = (
          <Space.Compact block>
            {input}
            <Addon
              value={isUnit ? unit : currency}
              options={options}
              disabled={disabled}
              onChange={isUnit ? onUnitChange : onCurrencyChange}
            />
          </Space.Compact>
        )
        break
      }
      case 'action':
        control = (
          <Space.Compact block>
            {input}
            <AppButton
              variant="secondary-outline"
              size={size}
              leadingIcon={actionIcon}
              label={actionLabel}
              disabled={disabled}
              onClick={() => onAction?.(value ?? '')}
            />
          </Space.Compact>
        )
        break
      default:
        control = input
    }
  }

  return (
    <FormField id={inputId} label={label} required={required} errorMessage={errorMessage}>
      {control}
    </FormField>
  )
}
