/**
 * Tạo dữ liệu e-form mới: id, trường theo loại, bước, form rỗng, form mẫu; tên hiển thị của loại trường.
 */

import type { FieldType, FormField, FormSchema, FormStep } from '@/core/types/e-form'

export const newId = () => crypto.randomUUID().slice(0, 8)

export const fieldTypeLabels: Record<FieldType, string> = {
  text: 'Chữ ngắn',
  textarea: 'Đoạn văn',
  number: 'Số',
  email: 'Email',
  date: 'Ngày',
  select: 'Danh sách chọn',
  radio: 'Radio (chọn 1)',
  checkbox: 'Checkbox (chọn nhiều)',
  file: 'Tải file',
}

export const hasOptions = (type: FieldType) =>
  type === 'select' || type === 'radio' || type === 'checkbox'

export const FILE_DEFAULTS = { maxFiles: 3, maxSizeMB: 1 }

export function createField(type: FieldType): FormField {
  const field: FormField = { id: newId(), label: fieldTypeLabels[type], type, required: false }
  if (hasOptions(type)) {
    field.options = [
      { label: 'Lựa chọn 1', value: 'lua-chon-1' },
      { label: 'Lựa chọn 2', value: 'lua-chon-2' },
    ]
  }
  if (type === 'file') Object.assign(field, FILE_DEFAULTS)
  return field
}

export function createStep(index: number): FormStep {
  return { id: newId(), title: `Bước ${index}`, fields: [] }
}

export function createEmptyForm(): FormSchema {
  const now = new Date().toISOString()
  return {
    id: newId(),
    title: 'Form chưa đặt tên',
    steps: [createStep(1)],
    createdAt: now,
    updatedAt: now,
  }
}

/** Form mẫu để thử: 2 bước, có điều kiện và upload file. */
export function createSampleForm(): FormSchema {
  const now = new Date().toISOString()
  const hasExp = newId()
  return {
    id: newId(),
    title: 'Đơn ứng tuyển (mẫu)',
    description: 'Form mẫu minh hoạ nhiều bước, điều kiện hiển thị và tải file.',
    createdAt: now,
    updatedAt: now,
    steps: [
      {
        id: newId(),
        title: 'Thông tin cá nhân',
        fields: [
          { id: newId(), label: 'Họ và tên', type: 'text', required: true, placeholder: 'Nguyễn Văn A' },
          { id: newId(), label: 'Email', type: 'email', required: true, placeholder: 'ban@vidu.vn' },
          { id: newId(), label: 'Ngày sinh', type: 'date', required: false },
        ],
      },
      {
        id: newId(),
        title: 'Kinh nghiệm',
        fields: [
          {
            id: hasExp,
            label: 'Bạn đã có kinh nghiệm làm việc?',
            type: 'radio',
            required: true,
            options: [
              { label: 'Có', value: 'co' },
              { label: 'Chưa', value: 'chua' },
            ],
          },
          {
            id: newId(),
            label: 'Số năm kinh nghiệm',
            type: 'number',
            required: true,
            visibleIf: { fieldId: hasExp, operator: 'equals', value: 'co' },
          },
          {
            id: newId(),
            label: 'CV đính kèm',
            type: 'file',
            required: false,
            ...FILE_DEFAULTS,
          },
          { id: newId(), label: 'Giới thiệu bản thân', type: 'textarea', required: false },
        ],
      },
    ],
  }
}
