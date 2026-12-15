'use client'

/**
 * Ô tìm kiếm dùng chung (bản React của app-search bên quân huấn).
 * - onChange: mỗi lần gõ (lọc phía client).
 * - onSearch: khi nhấn Enter hoặc bấm x xoá (gọi lại API).
 */

import { Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

export type AppSearchProps = {
  value?: string
  placeholder?: string
  /** Mỗi lần gõ (lọc phía client). */
  onChange?: (value: string) => void
  /** Enter hoặc bấm x xoá (gọi lại API). */
  onSearch?: (value: string) => void
  'aria-label'?: string
  /** Icon đầu ô; mặc định SearchOutlined (màn theo Figma truyền icon riêng, vd SvgIcon "search"). */
  icon?: React.ReactNode
}

export function AppSearch({
  value,
  placeholder = 'Tìm kiếm...',
  onChange,
  onSearch,
  'aria-label': ariaLabel = 'Tìm kiếm',
  icon = <SearchOutlined />,
}: AppSearchProps) {
  return (
    <Input
      type="search"
      prefix={icon}
      allowClear
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => onChange?.(e.target.value)}
      onPressEnter={(e) => onSearch?.(e.currentTarget.value)}
      onClear={() => onSearch?.('')}
    />
  )
}
