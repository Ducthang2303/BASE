'use client'

/**
 * Ô nhập nhiều dòng dùng chung (bản React của app-textarea bên quân huấn).
 * Controlled value + onChange(value: string); mặc định 4 dòng, tối đa 2000 ký tự; có label/required/errorMessage.
 */

import { useId } from 'react'
import { Input } from 'antd'
import type { TextAreaProps } from 'antd/es/input'
import { FormField, type FieldProps } from '@/shared/components/ui/FormField'

export type AppTextareaProps = FieldProps &
  Omit<TextAreaProps, 'value' | 'onChange' | 'status'> & {
    value?: string
    onChange?: (value: string) => void
  }

export function AppTextarea({
  id,
  label,
  required,
  errorMessage,
  value,
  onChange,
  rows = 4,
  maxLength = 2000,
  ...rest
}: AppTextareaProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FormField id={inputId} label={label} required={required} errorMessage={errorMessage}>
      <Input.TextArea
        {...rest}
        id={inputId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        status={errorMessage ? 'error' : undefined}
        aria-required={required || undefined}
      />
    </FormField>
  )
}
