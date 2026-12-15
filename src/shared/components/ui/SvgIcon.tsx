/**
 * Icon nét (stroke 2px) lấy nguyên file SVG từ Figma trong public/icons, tô bằng currentColor.
 * - Vẽ bằng CSS mask (class .svg-icon trong globals.css): một file dùng được cho mọi màu (xanh, trắng, xám, đỏ),
 *   đổi màu bằng `color` của phần tử cha như icon antd. Không cần 'use client', dùng được từ Server Component.
 * - Icon antd (@ant-design/icons) nét mảnh hơn Figma; màn nào theo Figma thì dùng icon này.
 * - Tên có hậu tố cỡ (vd `building-22`) là bản vẽ riêng cho cỡ đó: phóng bản 16px lên 22px sẽ làm nét dày 2.75px.
 *
 * @param name tên file trong public/icons (không có .svg)
 * @param size cạnh icon (px), mặc định 16
 * @example <AppButton leadingIcon={<SvgIcon name="plus" />} label="Thêm" />
 */

export type SvgIconName =
  | 'print'
  | 'xls'
  | 'xls-20'
  | 'mail'
  | 'mail-20'
  | 'calendar'
  | 'users'
  | 'building'
  | 'building-22'
  | 'layers'
  | 'layers-22'
  | 'tag'
  | 'tag-12'
  | 'tag-22'
  | 'search'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'undo'
  | 'eye'
  | 'edit'
  | 'trash'
  | 'trash-22'
  | 'plus'
  | 'save'
  | 'x'
  | 'info'
  | 'filter'
  | 'more'
  | 'history-22'
  | 'merge'
  | 'nav-home'
  | 'nav-news'
  | 'nav-file'
  | 'nav-briefcase'
  | 'nav-menu'
  // Bộ icon màn quản lý sự kiện (Figma 815:*). Hậu tố cỡ = bản vẽ riêng cho cỡ đó, giữ nét 2px
  // (riêng image-32 nét 1.5, check-14 nét 3 cho chấm bước). `x` là bản 20px; nút 16px dùng `x-16`.
  | 'send'
  | 'send-30'
  | 'globe'
  | 'globe-30'
  | 'trash-30'
  | 'alert-30'
  | 'check'
  | 'check-14'
  | 'check-18'
  | 'check-30'
  | 'x-16'
  | 'x-30'
  | 'pin'
  | 'pin-14'
  | 'clock-14'
  | 'clock-18'
  | 'calendar-14'
  | 'building-14'
  | 'user-14'
  | 'users-14'
  | 'users-20'
  | 'eye-14'
  | 'file-14'
  | 'file-18'
  | 'download'
  | 'download-18'
  | 'upload-22'
  | 'image-32'
  | 'history'
  | 'list'
  | 'more-16'
  | 'qr-14'
  | 'qr-20'
  | 'scan-14'
  | 'chevron-right-14'
  | 'chevron-right-18'

export function SvgIcon({ name, size = 16, className }: { name: SvgIconName; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={className ? `svg-icon ${className}` : 'svg-icon'}
      style={{ width: size, height: size, ['--icon' as string]: `url(/icons/${name}.svg)` }}
    />
  )
}
