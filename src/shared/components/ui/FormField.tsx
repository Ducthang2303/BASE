'use client'

/**
 * Khung label + dấu * bắt buộc + dòng lỗi dùng chung cho AppInput, AppInputDate, AppSelect, AppTextarea.
 * Không có label/errorMessage thì chỉ render control, để đặt được trong <Form.Item> của antd.
 */

/** Props chung cho control có label/lỗi (giống app-input, app-select... bên quân huấn). */
export type FieldProps = {
  label?: React.ReactNode
  required?: boolean
  /** Có nội dung thì control chuyển trạng thái lỗi và hiện dòng lỗi bên dưới. */
  errorMessage?: string
}

/**
 * Khung label + lỗi. Không truyền label/errorMessage thì chỉ render control,
 * nên vẫn đặt được trong <Form.Item> của antd.
 */
export function FormField({
  id,
  label,
  required,
  errorMessage,
  children,
}: FieldProps & { id: string; children: React.ReactNode }) {
  if (!label && !errorMessage) return <>{children}</>
  return (
    <div className="app-field">
      {label && (
        <label htmlFor={id} className="app-field-label">
          {label}
          {required && <span className="app-field-required" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {errorMessage && (
        <p className="app-field-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
