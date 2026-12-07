'use client'

/**
 * Panel sửa một trường trong builder (mở ngay dưới hàng trường đang chọn).
 * Sửa nhãn, loại, bước, gợi ý, lựa chọn, giới hạn file, bắt buộc và điều kiện hiển thị.
 * Điều kiện chỉ chọn được trường đứng trước (`conditionSources`) vì người điền phải trả lời trường đó trước.
 */
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
// Ô nhập/select/nút dùng bộ App* chung (quy ước CLAUDE.md); InputNumber, Switch, Alert chưa có bản App* nên giữ antd.
import { Alert, InputNumber, Switch } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { FILE_DEFAULTS, fieldTypeLabels, hasOptions, newId } from '@/core/utils/helpers/e-form-factory'
import { fitOperator, needsConditionValue, operatorsFor } from '@/core/utils/helpers/e-form-conditions'
import type { Condition, ConditionOperator, FieldType, FormField, FormStep } from '@/core/types/e-form'

// Dropdown rộng theo nội dung để không cắt chữ (ô select trong panel hẹp); tooltip khi ô đã chọn
// bị cắt do AppSelect tự gắn. Các select ở đây luôn phải có giá trị nên tắt nút xoá.
const selectProps = { popupMatchSelectWidth: false, allowClear: false } as const

type Props = {
  field: FormField
  steps: FormStep[]
  stepId: string
  /** Chỉ các trường đứng trước trường này mới làm điều kiện được. */
  conditionSources: FormField[]
  conditionProblem: string | null
  onChange: (patch: Partial<FormField>) => void
  onMoveToStep: (stepId: string) => void
  onDelete: () => void
}

export function FieldEditor({
  field,
  steps,
  stepId,
  conditionSources,
  conditionProblem,
  onChange,
  onMoveToStep,
  onDelete,
}: Props) {
  const cond = field.visibleIf
  const source = cond ? steps.flatMap((s) => s.fields).find((f) => f.id === cond.fieldId) : undefined
  const needsValue = cond && source && needsConditionValue(cond.operator)
  const options = field.options ?? []
  const id = (name: string) => `fe-${field.id}-${name}`

  const changeType = (type: FieldType) => {
    const patch: Partial<FormField> = { type }
    if (hasOptions(type) && !field.options?.length) {
      patch.options = [
        { label: 'Lựa chọn 1', value: newId() },
        { label: 'Lựa chọn 2', value: newId() },
      ]
    }
    if (type === 'file') {
      patch.maxFiles = field.maxFiles ?? FILE_DEFAULTS.maxFiles
      patch.maxSizeMB = field.maxSizeMB ?? FILE_DEFAULTS.maxSizeMB
    }
    onChange(patch)
  }

  const setCondition = (patch: Partial<Condition> | null) => {
    if (patch === null) return onChange({ visibleIf: undefined })
    const fallback = conditionSources[conditionSources.length - 1]
    const base: Condition = cond ?? {
      fieldId: fallback?.id ?? '',
      operator: fallback ? fitOperator(fallback.type) : 'equals',
    }
    onChange({ visibleIf: { ...base, ...patch } })
  }

  return (
    <div className="eform-editor">
      <div className="eform-editor-grid">
        <label htmlFor={id('label')}>Nhãn</label>
        <AppInput id={id('label')} value={field.label} onChange={(label) => onChange({ label })} />

        <label htmlFor={id('type')}>Loại</label>
        <div className="eform-editor-pair">
          {/* AppSelect trả `V | V[] | null` (dùng chung cho chọn nhiều) → ép về một giá trị. */}
          <AppSelect
            id={id('type')}
            {...selectProps}
            value={field.type}
            onChange={(v) => v && changeType(v as FieldType)}
            options={Object.entries(fieldTypeLabels).map(([value, label]) => ({
              value: value as FieldType,
              label,
            }))}
          />
          {steps.length > 1 && (
            <AppSelect
              aria-label="Thuộc bước"
              {...selectProps}
              value={stepId}
              onChange={(v) => v && onMoveToStep(v as string)}
              options={steps.map((s) => ({ value: s.id, label: s.title }))}
              prefix={<span className="eform-muted">Bước</span>}
            />
          )}
        </div>

        {!hasOptions(field.type) && field.type !== 'file' && field.type !== 'date' && (
          <>
            <label htmlFor={id('placeholder')}>Gợi ý</label>
            <AppInput
              id={id('placeholder')}
              value={field.placeholder}
              placeholder="Chữ mờ hiện trong ô khi chưa nhập"
              onChange={(v) => onChange({ placeholder: v || undefined })}
            />
          </>
        )}

        {hasOptions(field.type) && (
          <>
            <span className="eform-editor-top">Lựa chọn</span>
            <div className="eform-editor-options">
              {options.map((opt, i) => (
                <div key={opt.value} className="eform-editor-option">
                  <AppInput
                    value={opt.label}
                    aria-label={`Lựa chọn ${i + 1}`}
                    onChange={(label) =>
                      onChange({
                        options: options.map((o) => (o.value === opt.value ? { ...o, label } : o)),
                      })
                    }
                  />
                  <AppButton
                    variant="secondary-text"
                    leadingIcon={<DeleteOutlined />}
                    aria-label={`Xoá lựa chọn ${i + 1}`}
                    disabled={options.length <= 1}
                    onClick={() =>
                      onChange({ options: options.filter((o) => o.value !== opt.value) })
                    }
                  />
                </div>
              ))}
              <AppButton
                variant="secondary-dashed"
                size="sm"
                leadingIcon={<PlusOutlined />}
                label="Thêm lựa chọn"
                onClick={() =>
                  onChange({
                    options: [...options, { label: `Lựa chọn ${options.length + 1}`, value: newId() }],
                  })
                }
              />
            </div>
          </>
        )}

        {field.type === 'file' && (
          <>
            <label htmlFor={id('maxFiles')}>Giới hạn</label>
            <div className="eform-editor-pair">
              <InputNumber
                id={id('maxFiles')}
                min={1}
                max={10}
                suffix="file"
                value={field.maxFiles ?? FILE_DEFAULTS.maxFiles}
                onChange={(v) => onChange({ maxFiles: v ?? FILE_DEFAULTS.maxFiles })}
              />
              <InputNumber
                aria-label="Dung lượng tối đa mỗi file"
                min={0.1}
                max={2}
                step={0.1}
                suffix="MB/file"
                value={field.maxSizeMB ?? FILE_DEFAULTS.maxSizeMB}
                onChange={(v) => onChange({ maxSizeMB: v ?? FILE_DEFAULTS.maxSizeMB })}
              />
            </div>
          </>
        )}
      </div>

      <div className="eform-editor-toggles">
        <label className="eform-toggle">
          <Switch
            size="small"
            checked={field.required}
            onChange={(required) => onChange({ required })}
          />
          Bắt buộc nhập
        </label>

        <label className="eform-toggle">
          <Switch
            size="small"
            checked={!!cond}
            disabled={!cond && conditionSources.length === 0}
            onChange={(on) => setCondition(on ? {} : null)}
          />
          Chỉ hiện khi thoả điều kiện
          {!cond && conditionSources.length === 0 && (
            <span className="eform-muted">(cần có trường đứng trước)</span>
          )}
        </label>

        {cond && (
          <div className="eform-condition">
            {conditionProblem && <Alert type="warning" showIcon title={conditionProblem} />}
            <span className="eform-muted">Hiện khi</span>
            <AppSelect
              aria-label="Trường điều kiện"
              {...selectProps}
              value={source ? cond.fieldId : null}
              placeholder="Chọn trường đứng trước"
              onChange={(v) => {
                if (!v) return
                const fieldId = v as string
                const next = conditionSources.find((f) => f.id === fieldId)
                setCondition({
                  fieldId,
                  value: undefined,
                  operator: next ? fitOperator(next.type, cond.operator) : cond.operator,
                })
              }}
              // Giữ trường đang chọn trong danh sách dù nó đã bị kéo xuống sau (để còn thấy tên).
              options={[
                ...conditionSources,
                ...(source && !conditionSources.includes(source) ? [source] : []),
              ].map((f) => ({ value: f.id, label: f.label }))}
            />
            <div className="eform-editor-pair">
              <AppSelect<ConditionOperator>
                aria-label="Phép so sánh"
                {...selectProps}
                value={cond.operator}
                onChange={(v) => v && setCondition({ operator: v as ConditionOperator })}
                disabled={!source}
                options={source ? operatorsFor(source.type) : []}
              />
              {needsValue &&
                (source?.options ? (
                  <AppSelect
                    aria-label="Giá trị"
                    {...selectProps}
                    value={cond.value ?? null}
                    placeholder="Chọn giá trị"
                    onChange={(v) => v && setCondition({ value: v as string })}
                    options={source.options}
                  />
                ) : (
                  <AppInput
                    aria-label="Giá trị"
                    value={cond.value}
                    placeholder={source?.type === 'date' ? 'YYYY-MM-DD' : 'Giá trị'}
                    onChange={(value) => setCondition({ value })}
                  />
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="eform-editor-footer">
        <AppButton
          variant="danger-text"
          size="sm"
          leadingIcon={<DeleteOutlined />}
          label="Xoá trường"
          onClick={onDelete}
        />
      </div>
    </div>
  )
}
