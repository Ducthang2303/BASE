'use client'

/**
 * Vẽ một FormSchema thành antd Form để điền: nhiều bước (Steps), ẩn/hiện trường theo điều kiện, validate.
 * Dùng chung cho trang điền form và khung xem trước trong builder.
 * `onSubmit` nhận giá trị đã bỏ trường ẩn; ném lỗi để giữ dữ liệu đang nhập.
 */
import { useState } from 'react'
// Control dùng bộ App* chung (quy ước CLAUDE.md). InputNumber, Radio, Checkbox chưa có bản App* nên giữ antd.
import {
  Checkbox,
  Empty,
  Flex,
  Form,
  InputNumber,
  Radio,
  Steps,
  type FormItemProps,
} from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppInputDate } from '@/shared/components/ui/AppInputDate'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { allFields, pickVisibleValues, visibleFieldIds } from '@/core/utils/helpers/e-form-conditions'
import type { FormField, FormSchema, FormValues } from '@/core/types/e-form'
import { FileInput } from './FileInput'

type Rule = NonNullable<FormItemProps['rules']>[number]

type Props = {
  schema: FormSchema
  /** Nhận giá trị đã lọc trường ẩn. Ném lỗi để giữ nguyên dữ liệu đang nhập. */
  onSubmit?: (values: FormValues) => Promise<void> | void
  submitLabel?: string
  /**
   * Điều khiển bước đang hiện từ bên ngoài (màn xem trước trên điện thoại mở thẳng tới bước của
   * trường đang chọn). Không truyền thì renderer tự giữ bước.
   */
  step?: number
  onStepChange?: (step: number) => void
}

function control(field: FormField) {
  const { type, placeholder, options = [] } = field
  switch (type) {
    case 'textarea':
      return <AppTextarea rows={3} placeholder={placeholder} />
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={placeholder} />
    case 'email':
      return <AppInput type="email" placeholder={placeholder} />
    case 'date':
      return <AppInputDate placeholder={placeholder} />
    case 'select':
      return <AppSelect options={options} placeholder={placeholder ?? 'Chọn...'} />
    case 'radio':
      return <Radio.Group options={options} />
    case 'checkbox':
      return <Checkbox.Group options={options} />
    case 'file':
      return <FileInput maxFiles={field.maxFiles} maxSizeMB={field.maxSizeMB} />
    default:
      return <AppInput placeholder={placeholder} />
  }
}

function rules(field: FormField): Rule[] {
  const list: Rule[] = []
  const isArray = field.type === 'checkbox' || field.type === 'file'
  if (field.required) {
    list.push({
      required: true,
      type: isArray ? 'array' : undefined,
      min: isArray ? 1 : undefined,
      message: `Vui lòng ${isArray || field.options ? 'chọn' : 'nhập'} "${field.label}"`,
    })
  }
  if (field.type === 'email') list.push({ type: 'email', message: 'Email không hợp lệ' })
  return list
}

/**
 * AppInputDate làm việc với chuỗi "DD/MM/YYYY", còn bài nộp và điều kiện so sánh dùng "YYYY-MM-DD"
 * (dễ sắp xếp, đúng chuẩn khi gửi server). Đổi qua lại ngay tại Form.Item để giá trị trong form
 * luôn là YYYY-MM-DD, không phải đổi lại khi lưu hay khi tính điều kiện.
 */
const dateProps: Pick<FormItemProps, 'getValueProps' | 'normalize'> = {
  getValueProps: (v: unknown) => ({
    value: typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split('-').reverse().join('/') : v,
  }),
  normalize: (v: unknown) =>
    typeof v === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(v) ? v.split('/').reverse().join('-') : v || undefined,
}

export function FormRenderer({ schema, onSubmit, submitLabel = 'Gửi', step, onStepChange }: Props) {
  const [form] = Form.useForm()
  const [innerStep, setInnerStep] = useState(0)
  const stepIndex = step ?? innerStep
  const setStepIndex = onStepChange ?? setInnerStep
  const [submitting, setSubmitting] = useState(false)
  const values = (Form.useWatch([], { form, preserve: true }) ?? {}) as FormValues

  const steps = schema.steps
  const current = Math.min(stepIndex, Math.max(steps.length - 1, 0))
  const visible = visibleFieldIds(schema, values)
  const isLast = current >= steps.length - 1

  if (allFields(schema).length === 0) {
    return <Empty description="Form chưa có trường nào" />
  }

  const visibleIdsOf = (index: number) =>
    steps[index].fields.filter((f) => visible.has(f.id)).map((f) => f.id)

  async function next() {
    await form.validateFields(visibleIdsOf(current))
    setStepIndex(current + 1)
  }

  async function submit() {
    // Kiểm lại mọi bước: người dùng có thể đã đổi câu trả lời làm hiện thêm trường bắt buộc.
    for (let i = 0; i < steps.length; i++) {
      try {
        await form.validateFields(visibleIdsOf(i))
      } catch {
        setStepIndex(i)
        return
      }
    }
    const all = form.getFieldsValue(true) as FormValues
    setSubmitting(true)
    try {
      await onSubmit?.(pickVisibleValues(schema, all))
      form.resetFields()
      setStepIndex(0)
    } catch {
      // Nơi gọi đã báo lỗi; giữ nguyên dữ liệu đang nhập.
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form form={form} layout="vertical">
      {steps.length > 1 && (
        <Steps
          size="small"
          current={current}
          items={steps.map((s) => ({ title: s.title }))}
          style={{ marginBottom: 24 }}
        />
      )}

      {steps.map((step, index) =>
        step.fields.map((field) =>
          visible.has(field.id) ? (
            <Form.Item
              key={field.id}
              name={field.id}
              label={field.label}
              rules={rules(field)}
              hidden={index !== current}
              {...(field.type === 'date' ? dateProps : {})}
            >
              {control(field)}
            </Form.Item>
          ) : null,
        ),
      )}

      <Flex gap={8} justify="flex-end">
        {current > 0 && (
          <AppButton variant="secondary-outline" label="Quay lại" onClick={() => setStepIndex(current - 1)} />
        )}
        {isLast ? (
          <AppButton label={submitLabel} loading={submitting} onClick={() => void submit()} />
        ) : (
          <AppButton label="Tiếp" onClick={() => void next().catch(() => {})} />
        )}
      </Flex>
    </Form>
  )
}
