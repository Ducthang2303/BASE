'use client'

/**
 * Hộp thoại xác nhận (bản React của modal-confirm bên quân huấn), vd trước khi xoá.
 * content nhận JSX để in đậm tên đối tượng: content={<>Xoá <strong>{ten}</strong>?</>}; danger cho thao tác nguy hiểm.
 */

import { DeleteOutlined } from '@ant-design/icons'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppModal } from '@/shared/components/ui/AppModal'

export type ModalConfirmProps = {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title?: string
  /** ReactNode: muốn in đậm một phần thì truyền <>Xoá <strong>{ten}</strong>?</>. */
  content?: React.ReactNode
  cancelText?: string
  confirmText?: string
  icon?: React.ReactNode
  loading?: boolean
  danger?: boolean
}

export function ModalConfirm({
  open,
  onConfirm,
  onCancel,
  title = 'Xác nhận',
  content = 'Bạn có chắc chắn muốn thực hiện thao tác này?',
  cancelText = 'Hủy bỏ',
  confirmText = 'Xác nhận',
  icon = <DeleteOutlined />,
  loading,
  danger,
}: ModalConfirmProps) {
  return (
    <AppModal open={open} onCancel={onCancel} width={400} showHeader={false} footer={null}>
      <div className="app-confirm">
        <div className={`app-confirm-icon${danger ? ' app-confirm-icon--danger' : ''}`} aria-hidden="true">
          {icon}
        </div>
        <h2 className="app-confirm-title">{title}</h2>
        <p className="app-confirm-content">{content}</p>
        <div className="app-confirm-actions">
          <AppButton variant="secondary" block label={cancelText} onClick={onCancel} />
          <AppButton
            variant={danger ? 'secondary-danger' : 'primary'}
            block
            label={confirmText}
            loading={loading}
            onClick={onConfirm}
          />
        </div>
      </div>
    </AppModal>
  )
}
