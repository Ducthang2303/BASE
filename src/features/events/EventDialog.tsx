'use client'

/**
 * Hộp thoại xác nhận của màn quản lý sự kiện (Gửi duyệt, Đăng tải, Xoá, Dữ liệu chưa hợp lệ, Đăng bài...).
 * - Máy tính: modal giữa màn hình, icon tròn + tiêu đề + mô tả căn giữa (Figma desktop).
 * - Cảm ứng: bottom sheet căn trái (Figma mobile). Chọn theo useIsTouch lúc mở: hộp thoại chỉ mở sau thao tác
 *   của người dùng nên không lệch hydrate.
 * Khác ModalConfirm ở chỗ có phần thân tuỳ ý (khối tóm tắt sự kiện, ô ghi chú, radio) và tông xanh/xanh lá/đỏ.
 *
 * Hộp có class `is-<tone>` (cả modal lẫn sheet) để CSS đặt chiều cao ô ghi chú theo từng loại như Figma.
 *
 * @example
 *   <EventDialog open={open} tone="danger" icon={<SvgIcon name="trash-30" size={30} />} title="Xoá sự kiện?"
 *     width={480} confirmLabel="Xoá sự kiện" onConfirm={remove} onClose={close}>
 *     <EventBrief title={ev.title} meta="Nháp · cập nhật 06/12/2026" />
 *   </EventDialog>
 */

import { AppButton } from '@/shared/components/ui/AppButton'
import { AppModal } from '@/shared/components/ui/AppModal'
import { Drawer } from '@/shared/components/ui/antd'
import { SvgIcon } from '@/shared/components/ui/SvgIcon'
import type { DrawerProps, ModalProps } from 'antd'
import { useIsTouch } from '@/shared/hooks/useIsTouch'

export type EventDialogProps = {
  open: boolean
  onClose: () => void
  tone?: 'primary' | 'success' | 'danger'
  icon?: React.ReactNode
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  cancelLabel?: string
  confirmLabel?: string
  confirmIcon?: React.ReactNode
  onConfirm?: () => void
  /** Thay cả hàng nút (vd hộp thoại "Đăng bài thành công": Về danh sách / Xem bài đăng). */
  actions?: React.ReactNode
  /** Rộng modal trên máy tính (px); Figma mỗi hộp một cỡ: 480 xoá, 520 gửi duyệt / phê duyệt, 540–560 đăng / từ chối. */
  width?: number
}

const VARIANT = { primary: 'primary', success: 'success', danger: 'danger' } as const

/**
 * Khung bottom sheet chung (Figma mobile "Bảng trượt · ..."): tay nắm 40×5 (CSS .ev-sheet-section::before),
 * tiêu đề 18/700 không gạch dưới, nút × 20px nét 2px bên phải, lề hai bên 20px, đáy chừa vùng thanh vuốt iPhone.
 * Export để sheet tự dựng (vd "Thao tác" của thẻ sự kiện ở EventList) dùng cùng khung: `<Drawer {...SHEET} title=… />`.
 */
export const SHEET = {
  placement: 'bottom',
  size: 'auto',
  className: 'ev-sheet',
  classNames: { section: 'ev-sheet-section' },
  closable: { placement: 'end' },
  closeIcon: <SvgIcon name="x" size={20} />,
  styles: {
    wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '90vh' },
    header: { padding: '0 20px', borderBottom: 0 },
    title: { fontSize: 18, fontWeight: 700, lineHeight: '22px', color: '#082f64' },
    close: { color: '#5d738f' },
    body: { padding: '12px 20px calc(6px + env(safe-area-inset-bottom))' },
  },
} as const satisfies DrawerProps

/** Khung hộp thoại xác nhận trên máy tính (Figma "Popup ..."): đệm 28 đều 4 phía, bo 12, bóng xanh đậm. */
const DIALOG_STYLES: ModalProps['styles'] = {
  container: { padding: 28, borderRadius: 12, boxShadow: '0 12px 32px rgba(10,31,61,.25)' },
}

/** Khung hộp thoại biểu mẫu trên máy tính (Figma "Hộp thoại · ..."): đệm 24, bo 12, gạch dưới tiêu đề, × 20px. */
const PANEL_STYLES: ModalProps['styles'] = {
  container: { padding: 24, borderRadius: 12, boxShadow: '0 12px 32px rgba(10,31,61,.25)' },
  header: { marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #e2ebf5' },
  close: { top: 15, insetInlineEnd: 14, color: '#5d738f' },
  footer: { marginTop: 20 },
}

export function EventDialog({
  open,
  onClose,
  tone = 'primary',
  icon,
  title,
  description,
  children,
  cancelLabel = 'Huỷ',
  confirmLabel = 'Xác nhận',
  confirmIcon,
  onConfirm,
  actions,
  width = 520,
}: EventDialogProps) {
  const touch = useIsTouch()
  const footer = (
    <div className="ev-dialog-actions">
      {actions ?? (
        <>
          <AppButton variant="primary-outline" block label={cancelLabel} onClick={onClose} />
          {onConfirm && (
            <AppButton variant={VARIANT[tone]} block leadingIcon={confirmIcon} label={confirmLabel} onClick={onConfirm} />
          )}
        </>
      )}
    </div>
  )

  if (touch) {
    return (
      <Drawer {...SHEET} className={`ev-sheet is-${tone}`} open={open} onClose={onClose} title={title}>
        {description && <p className="ev-dialog-desc">{description}</p>}
        {children}
        {footer}
      </Drawer>
    )
  }

  return (
    <AppModal open={open} onCancel={onClose} width={width} showHeader={false} footer={null} styles={DIALOG_STYLES}>
      <div className={`ev-dialog is-${tone}`}>
        {icon && <span className={`ev-dialog-icon is-${tone}`}>{icon}</span>}
        <h2 className="ev-dialog-title">{title}</h2>
        {description && <p className="ev-dialog-desc">{description}</p>}
        <div className="ev-dialog-body">{children}</div>
        {footer}
      </div>
    </AppModal>
  )
}

/**
 * Hộp thoại dạng biểu mẫu / bảng (Figma "Thêm mới đơn vị tổ chức", "Lịch sử tham dự", "Xoá đơn vị"):
 * tiêu đề căn trái có icon + nút ×, nút ở góc phải dưới. Cảm ứng: bottom sheet, nút giãn đều.
 * Khác EventDialog (icon tròn, chữ căn giữa) nên tách riêng thay vì thêm cờ.
 */
export function EventPanel({
  open,
  onClose,
  icon,
  title,
  danger,
  // Figma: hộp thoại biểu mẫu danh mục rộng 720px.
  width = 720,
  footer,
  children,
}: {
  open: boolean
  onClose: () => void
  icon?: React.ReactNode
  title: string
  /** Icon tiêu đề màu đỏ (hộp thoại xoá). */
  danger?: boolean
  width?: number
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const touch = useIsTouch()
  const actions = <div className="ev-panel-actions">{footer}</div>
  if (touch) {
    return (
      <Drawer {...SHEET} open={open} onClose={onClose} title={title}>
        {children}
        {actions}
      </Drawer>
    )
  }
  return (
    <AppModal
      open={open}
      onCancel={onClose}
      width={width}
      className="ev-panel"
      styles={PANEL_STYLES}
      closeIcon={<SvgIcon name="x" size={20} />}
      title={
        // Hộp thoại xoá (Figma): tiêu đề căn giữa, icon vẫn bên trái.
        <span className={`ev-panel-title${danger ? ' is-danger' : ''}`}>
          {icon}
          <span className="ev-panel-title-text">{title}</span>
        </span>
      }
      footer={actions}
    >
      {children}
    </AppModal>
  )
}

/** Khối nền xanh nhạt tóm tắt đối tượng của hộp thoại (tên sự kiện / bài + dòng phụ). */
export function EventBrief({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="ev-brief">
      <strong>{title}</strong>
      {meta && <span>{meta}</span>}
    </div>
  )
}
