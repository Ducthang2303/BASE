'use client'

/**
 * Nút dùng chung (bản React của app-button bên quân huấn), dựng trên Button antd.
 *
 * variant = "<màu>" hoặc "<màu>-<kiểu>":
 * - Màu:  primary | secondary | danger | success | warning | info
 * - Kiểu: (bỏ trống = nền đặc) | outline (viền) | soft (nền nhạt) | dashed (viền đứt) | text (chỉ chữ) | link (như link)
 *   Ví dụ: "primary", "primary-outline", "danger-soft", "success-outline", "warning-dashed", "info-text".
 * - Tên tắt / tên cũ bên quân huấn vẫn dùng được: outline, dashed, text, link, ghost, secondary-danger, outline-danger.
 *
 * Khác:
 * - size: xs | sm | md | lg | xl; leadingIcon/trailingIcon là ReactNode (vd <PlusOutlined />).
 * - Nút chỉ có icon: truyền leadingIcon + aria-label, không truyền label. circle để bo tròn, shape="round" để bo viên thuốc.
 * - type mặc định "button" (không tự submit form); muốn submit: type="submit".
 * - Nhóm nút kiểu "Ngày/Tuần/Tháng" (buttonType="group" bên quân huấn): dùng Segmented của antd.
 *
 * @example
 *   <AppButton label="Lưu" />
 *   <AppButton variant="primary-outline" label="Xuất Excel" leadingIcon={<DownloadOutlined />} />
 *   <AppButton variant="danger-soft" label="Xoá" />
 *   <AppButton variant="secondary-text" leadingIcon={<MoreOutlined />} aria-label="Thao tác" />
 */

import { Button, type ButtonProps } from 'antd'

/**
 * Màu → `color` của antd. success/warning/info dùng màu preset của antd (green/orange/cyan)
 * vì Button antd chưa nhận trực tiếp colorSuccess/colorWarning từ theme.
 */
const COLORS = {
  primary: 'primary',
  secondary: 'default',
  danger: 'danger',
  success: 'green',
  warning: 'orange',
  info: 'cyan',
} as const satisfies Record<string, ButtonProps['color']>

/** Kiểu → `variant` của antd. "solid" là mặc định nên không viết vào tên (primary = primary-solid). */
const STYLES = {
  solid: 'solid',
  outline: 'outlined',
  soft: 'filled',
  dashed: 'dashed',
  text: 'text',
  link: 'link',
} as const satisfies Record<string, ButtonProps['variant']>

type ButtonColor = keyof typeof COLORS
type ButtonStyle = Exclude<keyof typeof STYLES, 'solid'>
type CanonicalVariant = ButtonColor | `${ButtonColor}-${ButtonStyle}`

/**
 * Tên tắt và tên cũ bên quân huấn, quy về tên chuẩn <màu>-<kiểu>.
 * Giữ secondary-danger / outline-danger để code chuyển từ Angular sang không phải sửa tên.
 */
const ALIASES = {
  outline: 'secondary-outline',
  dashed: 'secondary-dashed',
  text: 'primary-text',
  link: 'primary-link',
  ghost: 'secondary-text',
  'secondary-danger': 'danger-soft',
  'outline-danger': 'danger-outline',
} as const satisfies Record<string, CanonicalVariant>

export type AppButtonVariant = CanonicalVariant | keyof typeof ALIASES
export type AppButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/** Đổi tên variant (vd "danger-soft") thành cặp color + variant của antd. */
function resolveVariant(name: AppButtonVariant): Pick<ButtonProps, 'color' | 'variant'> {
  const canonical: CanonicalVariant = name in ALIASES ? ALIASES[name as keyof typeof ALIASES] : (name as CanonicalVariant)
  const [color, style = 'solid'] = canonical.split('-') as [ButtonColor, keyof typeof STYLES | undefined]
  // secondary nền đặc: antd "default + solid" là nút đen, quân huấn dùng nút xám nhạt → dùng "filled".
  if (color === 'secondary' && style === 'solid') return { color: 'default', variant: 'filled' }
  return { color: COLORS[color], variant: STYLES[style] }
}

/** antd chỉ có 3 cỡ: xs/sm dùng chung "small", lg/xl dùng chung "large". */
const SIZES: Record<AppButtonSize, ButtonProps['size']> = {
  xs: 'small',
  sm: 'small',
  md: 'middle',
  lg: 'large',
  xl: 'large',
}

export type AppButtonProps = Omit<ButtonProps, 'type' | 'htmlType' | 'variant' | 'color' | 'size' | 'icon'> & {
  /** Kiểu thẻ button HTML. Mặc định "button" để không vô tình submit form. */
  type?: 'button' | 'submit' | 'reset'
  /** Màu + kiểu nút, xem đầu file. Mặc định "primary". */
  variant?: AppButtonVariant
  size?: AppButtonSize
  label?: React.ReactNode
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  /** Nút tròn (thường dùng cho nút chỉ có icon). */
  circle?: boolean
}

export function AppButton({
  type = 'button',
  variant = 'primary',
  size = 'md',
  label,
  leadingIcon,
  trailingIcon,
  circle,
  children,
  ...rest
}: AppButtonProps) {
  return (
    <Button
      {...rest}
      {...resolveVariant(variant)}
      htmlType={type}
      size={SIZES[size]}
      shape={circle ? 'circle' : rest.shape}
      // antd chỉ nhận một icon: ưu tiên icon trái; chỉ có icon phải thì đặt icon ở cuối.
      icon={leadingIcon ?? trailingIcon}
      iconPlacement={!leadingIcon && trailingIcon ? 'end' : 'start'}
    >
      {label}
      {children}
      {/* Có cả hai icon: icon trái đã nằm ở prop icon, icon phải render sau chữ. */}
      {leadingIcon && trailingIcon}
    </Button>
  )
}
