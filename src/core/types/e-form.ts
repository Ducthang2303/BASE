/**
 * Kiểu dữ liệu e-form: trường, bước, điều kiện hiển thị, form, bài nộp, vai trò.
 * Giữ ổn định khi chuyển lưu lên server: backend nên trả đúng các kiểu này.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'email'
  | 'date'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'file'

export type ConditionOperator = 'equals' | 'notEquals' | 'isEmpty' | 'isNotEmpty'

/** Trường chỉ hiện khi điều kiện đúng. Với checkbox (nhiều giá trị), `equals` = "có chọn". */
export type Condition = {
  fieldId: string
  operator: ConditionOperator
  value?: string
}

export type FieldOption = { label: string; value: string }

export type FormField = {
  /** Ổn định, dùng làm key trong dữ liệu gửi đi. */
  id: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  /** Cho select / radio / checkbox. */
  options?: FieldOption[]
  /** Không có = luôn hiện. */
  visibleIf?: Condition
  /** Cho file. */
  maxFiles?: number
  maxSizeMB?: number
}

export type FormStep = { id: string; title: string; fields: FormField[] }

export type FormSchema = {
  id: string
  title: string
  description?: string
  steps: FormStep[]
  createdAt: string
  updatedAt: string
}

export type StoredFile = { name: string; size: number; type: string; dataUrl: string }

export type Role = 'admin' | 'user'

export type FormValues = Record<string, unknown>

export type Submission = {
  id: string
  formId: string
  values: FormValues
  submittedBy: Role
  submittedAt: string
}
