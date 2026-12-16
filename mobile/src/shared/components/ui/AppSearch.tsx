/**
 * Ô tìm kiếm có icon kính lúp (cùng vai trò AppSearch bên web), dựng trên Input của gluestack-ui (./input).
 * Gõ thì gọi onChange; bấm "tìm" trên bàn phím thì gọi onSubmit (nếu có).
 */
import Ionicons from '@expo/vector-icons/Ionicons'
import { Input, InputField, InputSlot } from './input'
import { colors } from '@/styles/theme'

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  placeholder?: string
  className?: string
}

export function AppSearch({ value, onChange, onSubmit, placeholder = 'Tìm kiếm', className = '' }: Props) {
  return (
    <Input className={`h-11 rounded-lg border-line bg-white ${className}`}>
      <InputSlot className="pl-3">
        <Ionicons name="search" size={18} color={colors.muted} />
      </InputSlot>
      {/* Chữ 16px: iOS tự phóng to khi ô nhập có chữ nhỏ hơn (cùng quy tắc bên web). */}
      <InputField
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        returnKeyType="search"
        className="text-base text-body"
      />
    </Input>
  )
}
