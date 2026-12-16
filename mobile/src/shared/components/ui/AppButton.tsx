/**
 * Nút dùng chung của app (cùng tên với AppButton bên web), dựng trên Button của gluestack-ui (./button).
 * variant: primary (nền navy), danger (nền đỏ, vd "Xem 128 kết quả"), outline (viền navy, vd "Đặt lại").
 *
 * @example <AppButton label="Xem kết quả" variant="danger" onPress={apply} className="flex-1" />
 */
import { Button, ButtonText } from './button'

type Variant = 'primary' | 'danger' | 'outline'

const BUTTON: Record<Variant, string> = {
  primary: 'bg-brand',
  danger: 'bg-alert',
  outline: 'bg-white border border-brand',
}
const TEXT: Record<Variant, string> = {
  primary: 'text-white',
  danger: 'text-white',
  outline: 'text-brand',
}

type Props = {
  label: string
  onPress?: () => void
  variant?: Variant
  disabled?: boolean
  /** Thêm class cho nút (vd `flex-1` khi xếp 2 nút một hàng). */
  className?: string
}

export function AppButton({ label, onPress, variant = 'primary', disabled, className = '' }: Props) {
  return (
    <Button
      onPress={onPress}
      isDisabled={disabled}
      // Cao 48 (khác mặc định 36 của gluestack): nút chính trên điện thoại cần vùng chạm lớn, theo Figma.
      className={`h-12 rounded-lg ${BUTTON[variant]} ${className}`}
    >
      <ButtonText className={`text-base font-semibold ${TEXT[variant]}`}>{label}</ButtonText>
    </Button>
  )
}
