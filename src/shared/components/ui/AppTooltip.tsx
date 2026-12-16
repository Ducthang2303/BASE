'use client'

/**
 * Tooltip antd, nhưng trên màn cảm ứng chỉ render phần tử con.
 * Lý do: trên iOS (Safari và WebView của app), chạm lần đầu vào phần tử có tooltip chỉ kích hoạt
 * "rê chuột" để hiện tooltip, cú bấm bị nuốt; người dùng phải chạm 2 lần mới mở link/nút.
 * Vì vậy thông tin trong tooltip không được là thông tin duy nhất: trên điện thoại phải hiện sẵn
 * (xem docs/mobile-app.md).
 *
 * @example <AppTooltip title="Xoá bước"><AppButton ... /></AppTooltip>
 */
import { Tooltip, type TooltipProps } from 'antd'
import { useIsTouch } from '@/shared/hooks/useIsTouch'

export function AppTooltip({ children, ...props }: TooltipProps) {
  const touch = useIsTouch()
  if (touch) return <>{children}</>
  return <Tooltip {...props}>{children}</Tooltip>
}
