'use client'

/**
 * Hộp thoại xác nhận của màn quản lý sự kiện (Gửi duyệt, Đăng tải, Xoá, Dữ liệu chưa hợp lệ, Đăng bài...).
 * - Máy tính: modal giữa màn hình, icon tròn + tiêu đề + mô tả căn giữa (Figma desktop).
 * - Cảm ứng: bottom sheet căn trái (Figma mobile). Chọn theo useIsTouch lúc mở: hộp thoại chỉ mở sau thao tác
 *   của người dùng nên không lệch hydrate.
 * Khác ModalConfirm ở chỗ có phần thân tuỳ ý (khối tóm tắt sự kiện, ô ghi chú, radio) và tông xanh/xanh lá/đỏ.
 *
 * @example
 *   <EventDialog open={open} tone="danger" icon={<DeleteOutlined />} title="Xoá sự kiện?"
 *     confirmLabel="Xoá sự kiện" onConfirm={remove} onClose={close}>
 *     <EventBrief title={ev.title} meta="Nháp · cập nhật 06/12/2026" />
 *   </EventDialog>
 */

import { AppButton } from '@/shared/components/ui/AppButton'
import { AppModal } from '@/shared/components/ui/AppModal'
import { Drawer } from '@/shared/components/ui/antd'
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
}

const VARIANT = { primary: 'primary', success: 'success', danger: 'danger' } as const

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
      <Drawer
        open={open}
        onClose={onClose}
        placement="bottom"
        size="auto"
        title={title}
        className="ev-sheet"
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '90vh' },
          body: { padding: '4px 16px calc(16px + env(safe-area-inset-bottom))' },
        }}
      >
        {description && <p className="ev-dialog-desc">{description}</p>}
        {children}
        {footer}
      </Drawer>
    )
  }

  return (
    <AppModal open={open} onCancel={onClose} width={440} showHeader={false} footer={null}>
      <div className="ev-dialog">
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
  width = 560,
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
      <Drawer
        open={open}
        onClose={onClose}
        placement="bottom"
        size="auto"
        title={title}
        closable={{ placement: 'end' }}
        className="ev-sheet"
        styles={{
          wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '90vh' },
          body: { padding: '4px 16px calc(16px + env(safe-area-inset-bottom))' },
        }}
      >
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
      title={
        <span className={`ev-panel-title${danger ? ' is-danger' : ''}`}>
          {icon}
          {title}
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
