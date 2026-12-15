'use client'

/**
 * Modal form dùng chung (bản React của app-modal bên quân huấn).
 * Footer mặc định: Hủy bỏ / Lưu nháp / Xác nhận. Nút Lưu nháp, Xác nhận chỉ hiện khi truyền onSaveDraft, onSubmit.
 * footer={null} để ẩn footer, showHeader={false} để ẩn tiêu đề và nút x. Mặc định không đóng khi bấm ra ngoài.
 */

import { Modal, type ModalProps } from 'antd'
import { AppButton } from '@/shared/components/ui/AppButton'

export type AppModalProps = {
  open: boolean
  title?: React.ReactNode
  /** Nút Hủy, nút x, phím Esc. */
  onCancel: () => void
  /** Không truyền thì ẩn nút Xác nhận. */
  onSubmit?: () => void
  /** Không truyền thì ẩn nút Lưu nháp. */
  onSaveDraft?: () => void
  cancelText?: string
  draftText?: string
  submitText?: string
  /** Khoá nút Lưu nháp / Xác nhận khi đang gửi. */
  loading?: boolean
  width?: number | string
  centered?: boolean
  maskClosable?: boolean
  /** Footer tuỳ biến; null để ẩn footer. */
  footer?: React.ReactNode
  /** false: ẩn cả tiêu đề lẫn nút x. */
  showHeader?: boolean
  className?: string
  /** Style từng phần của Modal antd (container, header, close, footer...), cho màn có thiết kế riêng. */
  styles?: ModalProps['styles']
  /** Thay icon nút x. */
  closeIcon?: React.ReactNode
  children?: React.ReactNode
}

export function AppModal({
  open,
  title,
  onCancel,
  onSubmit,
  onSaveDraft,
  cancelText = 'Hủy bỏ',
  draftText = 'Lưu nháp',
  submitText = 'Xác nhận',
  loading,
  width = 960,
  centered = true,
  maskClosable = false,
  footer,
  showHeader = true,
  className,
  styles,
  closeIcon,
  children,
}: AppModalProps) {
  const defaultFooter = (
    <div className="app-modal-actions">
      <AppButton variant="secondary" label={cancelText} onClick={onCancel} />
      {onSaveDraft && <AppButton label={draftText} disabled={loading} onClick={onSaveDraft} />}
      {onSubmit && <AppButton label={submitText} loading={loading} onClick={onSubmit} />}
    </div>
  )

  return (
    <Modal
      open={open}
      title={showHeader ? title : undefined}
      closable={showHeader}
      onCancel={onCancel}
      width={width}
      centered={centered}
      mask={{ closable: maskClosable }}
      footer={footer === undefined ? defaultFooter : footer}
      className={className}
      styles={styles}
      closeIcon={closeIcon}
      destroyOnHidden
    >
      {children}
    </Modal>
  )
}
