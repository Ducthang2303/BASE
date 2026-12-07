/**
 * Logic điều kiện hiển thị của e-form: tính trường đang hiện, bỏ giá trị trường ẩn,
 * phép so sánh theo loại trường, mô tả điều kiện cho tooltip. Không phụ thuộc giao diện.
 */

import type {
  Condition,
  ConditionOperator,
  FieldType,
  FormField,
  FormSchema,
  FormValues,
} from '@/core/types/e-form'

export function allFields(schema: Pick<FormSchema, 'steps'>): FormField[] {
  return schema.steps.flatMap((step) => step.fields)
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  )
}

function matches(value: unknown, target: string): boolean {
  if (Array.isArray(value)) return value.map(String).includes(target)
  return value !== undefined && value !== null && String(value) === target
}

function evaluate(condition: Condition, value: unknown): boolean {
  switch (condition.operator) {
    case 'isEmpty':
      return isEmpty(value)
    case 'isNotEmpty':
      return !isEmpty(value)
    case 'equals':
      return matches(value, condition.value ?? '')
    case 'notEquals':
      return !matches(value, condition.value ?? '')
  }
}

/**
 * Tính tập trường đang hiện. Điều kiện trỏ tới trường không tồn tại thì bỏ qua (luôn hiện).
 * Trường phụ thuộc vào một trường đang ẩn thì cũng ẩn (ẩn theo chuỗi).
 */
export function visibleFieldIds(schema: Pick<FormSchema, 'steps'>, values: FormValues): Set<string> {
  const fields = allFields(schema)
  const byId = new Map(fields.map((f) => [f.id, f]))
  const memo = new Map<string, boolean>()

  const visible = (field: FormField, seen: Set<string>): boolean => {
    const cached = memo.get(field.id)
    if (cached !== undefined) return cached
    const cond = field.visibleIf
    let result = true
    if (cond && byId.has(cond.fieldId) && !seen.has(field.id)) {
      const source = byId.get(cond.fieldId)!
      const next = new Set(seen).add(field.id)
      result = visible(source, next) && evaluate(cond, values[cond.fieldId])
    }
    memo.set(field.id, result)
    return result
  }

  return new Set(fields.filter((f) => visible(f, new Set())).map((f) => f.id))
}

/** Bỏ giá trị của trường ẩn / không còn tồn tại. */
export function pickVisibleValues(schema: Pick<FormSchema, 'steps'>, values: FormValues): FormValues {
  const visible = visibleFieldIds(schema, values)
  return Object.fromEntries(Object.entries(values).filter(([id]) => visible.has(id)))
}

/** Các trường đứng trước `fieldId` theo thứ tự điền (bước trước + phía trên cùng bước). */
export function fieldsBefore(schema: Pick<FormSchema, 'steps'>, fieldId: string): FormField[] {
  const fields = allFields(schema)
  const index = fields.findIndex((f) => f.id === fieldId)
  return index < 0 ? [] : fields.slice(0, index)
}

type OperatorOption = { value: ConditionOperator; label: string }

/** Chữ của phép so sánh phụ thuộc loại trường làm điều kiện (chọn ≠ nhập ≠ tải file). */
const operatorSets: Record<'choice' | 'multi' | 'file' | 'input', OperatorOption[]> = {
  choice: [
    { value: 'equals', label: 'là' },
    { value: 'notEquals', label: 'không là' },
    { value: 'isNotEmpty', label: 'đã chọn' },
    { value: 'isEmpty', label: 'chưa chọn' },
  ],
  multi: [
    { value: 'equals', label: 'có chọn' },
    { value: 'notEquals', label: 'không chọn' },
    { value: 'isNotEmpty', label: 'đã chọn ít nhất một' },
    { value: 'isEmpty', label: 'chưa chọn gì' },
  ],
  file: [
    { value: 'isNotEmpty', label: 'đã tải lên' },
    { value: 'isEmpty', label: 'chưa tải lên' },
  ],
  input: [
    { value: 'equals', label: 'là' },
    { value: 'notEquals', label: 'không là' },
    { value: 'isNotEmpty', label: 'đã nhập' },
    { value: 'isEmpty', label: 'còn trống' },
  ],
}

export function operatorsFor(type: FieldType): OperatorOption[] {
  if (type === 'select' || type === 'radio') return operatorSets.choice
  if (type === 'checkbox') return operatorSets.multi
  if (type === 'file') return operatorSets.file
  return operatorSets.input
}

/** Giữ phép so sánh nếu còn hợp với loại trường mới, không thì lấy phép đầu tiên. */
export function fitOperator(type: FieldType, current?: ConditionOperator): ConditionOperator {
  const ops = operatorsFor(type)
  return ops.some((o) => o.value === current) ? current! : ops[0].value
}

export const needsConditionValue = (op: ConditionOperator) => op === 'equals' || op === 'notEquals'

/** "Hiện khi "Kinh nghiệm" là "Có"" — dùng cho tooltip. */
export function describeCondition(condition: Condition, fields: FormField[]): string {
  const source = fields.find((f) => f.id === condition.fieldId)
  if (!source) return 'Điều kiện trỏ tới trường đã bị xoá (đang luôn hiện)'
  const op =
    operatorsFor(source.type).find((o) => o.value === condition.operator)?.label ??
    condition.operator
  if (!needsConditionValue(condition.operator)) {
    return `Hiện khi "${source.label}" ${op}`
  }
  const value =
    source.options?.find((o) => o.value === condition.value)?.label ?? condition.value ?? ''
  return `Hiện khi "${source.label}" ${op} "${value}"`
}
