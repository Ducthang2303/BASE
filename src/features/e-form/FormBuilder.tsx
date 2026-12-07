'use client'

/**
 * Builder `/e-form/[id]/edit` (3 cột): bảng loại trường | form đang thiết kế | xem trước.
 * Kéo thả: loại trường mới từ bảng trái hoặc sắp xếp/chuyển bước trường có sẵn (HTML5 drag & drop).
 * Thay đổi chỉ ghi khi bấm "Lưu form".
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BranchesOutlined,
  DeleteOutlined,
  DownOutlined,
  HolderOutlined,
  PlusOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import {
  antdTheme,
  App,
  Card,
  Popconfirm,
  Result,
  Space,
  Spin,
  Tag,
  Tooltip,
  Typography,
} from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { allFields, describeCondition, fieldsBefore } from '@/core/utils/helpers/e-form-conditions'
import { createField, createStep, fieldTypeLabels } from '@/core/utils/helpers/e-form-factory'
import { getForm, saveForm, StorageFullError } from '@/core/services/e-form'
import type { FieldType, FormField, FormSchema } from '@/core/types/e-form'
import { FieldEditor } from './FieldEditor'
import { FieldPalette, fieldTypeIcons } from './FieldPalette'
import { FormRenderer } from './FormRenderer'

type DropTarget = { stepId: string; index: number }
/** Đang kéo: một trường có sẵn (sắp xếp lại) hoặc một loại trường mới từ bảng bên trái. */
type Drag = { kind: 'move'; fieldId: string } | { kind: 'new'; type: FieldType }

function insertField(schema: FormSchema, field: FormField, target: DropTarget): FormSchema {
  return {
    ...schema,
    steps: schema.steps.map((s) =>
      s.id === target.stepId
        ? {
            ...s,
            fields: [...s.fields.slice(0, target.index), field, ...s.fields.slice(target.index)],
          }
        : s,
    ),
  }
}

/** Bỏ field khỏi bước nguồn rồi chèn vào (stepId, index). */
function moveField(schema: FormSchema, fieldId: string, target: DropTarget): FormSchema {
  const from = schema.steps.find((s) => s.fields.some((f) => f.id === fieldId))
  if (!from) return schema
  const fromIndex = from.fields.findIndex((f) => f.id === fieldId)
  const field = from.fields[fromIndex]
  let index = target.index
  if (from.id === target.stepId && fromIndex < index) index -= 1
  const removed = {
    ...schema,
    steps: schema.steps.map((s) => ({ ...s, fields: s.fields.filter((f) => f.id !== fieldId) })),
  }
  return insertField(removed, field, { ...target, index })
}

export function FormBuilder({ formId }: { formId: string }) {
  const { message } = App.useApp()
  const { token } = antdTheme.useToken()
  const [schema, setSchema] = useState<FormSchema | null | undefined>(undefined)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [drop, setDrop] = useState<DropTarget | null>(null)

  useEffect(() => {
    getForm(formId).then(setSchema)
  }, [formId])

  if (schema === undefined) return <Spin />
  if (schema === null) {
    return (
      <Result
        status="404"
        title="Không tìm thấy form"
        extra={
          <Link href="/e-form">
            <AppButton label="Về danh sách form" />
          </Link>
        }
      />
    )
  }

  const fields = allFields(schema)

  const update = (next: FormSchema) => {
    setSchema(next)
    setDirty(true)
  }

  const updateField = (fieldId: string, patch: Partial<FormField>) =>
    update({
      ...schema,
      steps: schema.steps.map((s) => ({
        ...s,
        fields: s.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
      })),
    })

  const addField = (type: FieldType, target: DropTarget) => {
    const field = createField(type)
    update(insertField(schema, field, target))
    setSelectedId(field.id)
  }

  /** Bấm ở bảng loại trường: chèn ngay sau trường đang chọn, nếu không thì cuối bước cuối. */
  const addFromPalette = (type: FieldType) => {
    const step = schema.steps.find((s) => s.fields.some((f) => f.id === selectedId))
    if (step) {
      const index = step.fields.findIndex((f) => f.id === selectedId) + 1
      return addField(type, { stepId: step.id, index })
    }
    const last = schema.steps[schema.steps.length - 1]
    addField(type, { stepId: last.id, index: last.fields.length })
  }

  const deleteField = (fieldId: string) => {
    update({
      ...schema,
      steps: schema.steps.map((s) => ({ ...s, fields: s.fields.filter((f) => f.id !== fieldId) })),
    })
    setSelectedId(null)
  }

  const save = async () => {
    try {
      await saveForm({ ...schema, updatedAt: new Date().toISOString() })
      setDirty(false)
      message.success('Đã lưu form')
    } catch (error) {
      message.error(error instanceof StorageFullError ? error.message : 'Lưu thất bại')
    }
  }

  const endDrag = () => {
    setDrag(null)
    setDrop(null)
  }

  const commitDrop = () => {
    if (drag && drop) {
      if (drag.kind === 'move') update(moveField(schema, drag.fieldId, drop))
      else addField(drag.type, drop)
    }
    endDrag()
  }

  /** Điều kiện trỏ tới trường đứng sau → người điền chưa trả lời tới. */
  const conditionProblem = (field: FormField): string | null => {
    const cond = field.visibleIf
    if (!cond) return null
    if (!fields.some((f) => f.id === cond.fieldId)) return 'Trường điều kiện đã bị xoá'
    if (!fieldsBefore(schema, field.id).some((f) => f.id === cond.fieldId)) {
      return 'Trường điều kiện đang nằm sau trường này. Hãy đưa nó lên trước.'
    }
    return null
  }

  // Biến CSS màu lấy từ theme antd (styles/theme.ts): CSS var của antd chỉ có trong phần tử antd,
  // còn class eform-* là CSS riêng, nên phải truyền token xuống để đổi theme thì builder đổi theo.
  const themeVars = {
    '--eform-primary': token.colorPrimary,
    '--eform-primary-bg': token.colorPrimaryBg,
    '--eform-primary-bg-hover': token.colorPrimaryBgHover,
    '--eform-primary-border': token.colorPrimaryBorder,
    '--eform-text': token.colorText,
    '--eform-text-secondary': token.colorTextSecondary,
    '--eform-text-tertiary': token.colorTextTertiary,
    '--eform-text-quaternary': token.colorTextQuaternary,
    '--eform-border': token.colorBorder,
    '--eform-border-secondary': token.colorBorderSecondary,
    '--eform-bg': token.colorBgContainer,
    '--eform-bg-subtle': token.colorFillQuaternary,
    '--eform-error': token.colorError,
    '--eform-warning': token.colorWarning,
    '--eform-on-primary': token.colorTextLightSolid,
  } as React.CSSProperties

  return (
    <div style={themeVars}>
      <div className="eform-toolbar">
        <Space>
          <Link href="/e-form">← Danh sách form</Link>
          {dirty && <Tag color="orange">Chưa lưu</Tag>}
        </Space>
        <Space>
          <Link href={`/e-form/${schema.id}`}>
            <AppButton variant="secondary-outline" label="Mở trang điền" />
          </Link>
          <AppButton label="Lưu form" onClick={save} disabled={!dirty} />
        </Space>
      </div>

      <div className={drag ? 'eform-builder is-dragging' : 'eform-builder'}>
        <FieldPalette
          onDragStart={(type) => setDrag({ kind: 'new', type })}
          onDragEnd={endDrag}
          onAdd={addFromPalette}
        />

        <div className="eform-canvas">
          <Card size="small">
            <AppInput
              variant="borderless"
              // Style inline thay vì CSS .ant-*: styles/globals.css không override class antd.
              style={{ fontSize: 20, fontWeight: 600 }}
              value={schema.title}
              aria-label="Tiêu đề form"
              placeholder="Tiêu đề form"
              onChange={(title) => update({ ...schema, title })}
            />
            <AppTextarea
              variant="borderless"
              value={schema.description}
              aria-label="Mô tả form"
              placeholder="Thêm mô tả cho người điền (không bắt buộc)"
              autoSize={{ minRows: 1, maxRows: 4 }}
              onChange={(v) => update({ ...schema, description: v || undefined })}
            />
          </Card>

          {schema.steps.map((step, stepIndex) => (
            <Card
              key={step.id}
              size="small"
              title={
                <div className="eform-step-title">
                  {schema.steps.length > 1 && (
                    <span className="eform-step-number">{stepIndex + 1}</span>
                  )}
                  <AppInput
                    variant="borderless"
                    style={{ fontWeight: 600, paddingLeft: 4 }}
                    value={step.title}
                    aria-label={`Tên bước ${stepIndex + 1}`}
                    onChange={(title) =>
                      update({
                        ...schema,
                        steps: schema.steps.map((s) => (s.id === step.id ? { ...s, title } : s)),
                      })
                    }
                  />
                </div>
              }
              extra={
                schema.steps.length > 1 && (
                  <Popconfirm
                    title="Xoá bước này cùng các trường bên trong?"
                    okText="Xoá"
                    cancelText="Huỷ"
                    onConfirm={() =>
                      update({ ...schema, steps: schema.steps.filter((s) => s.id !== step.id) })
                    }
                  >
                    <Tooltip title="Xoá bước">
                      <AppButton variant="danger-text" leadingIcon={<DeleteOutlined />} aria-label="Xoá bước" />
                    </Tooltip>
                  </Popconfirm>
                )
              }
            >
              <div
                className="eform-field-list"
                onDragOver={(e) => {
                  if (!drag) return
                  e.preventDefault()
                  // Thả vào vùng trống của danh sách → cuối bước.
                  if (e.target === e.currentTarget) {
                    setDrop({ stepId: step.id, index: step.fields.length })
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  commitDrop()
                }}
              >
                {step.fields.map((field, index) => {
                  const problem = conditionProblem(field)
                  const selected = selectedId === field.id
                  return (
                    <div key={field.id}>
                      {drop?.stepId === step.id && drop.index === index && (
                        <div className="eform-drop-line" />
                      )}
                      <div
                        className={[
                          'eform-field-row',
                          selected && 'is-selected',
                          drag?.kind === 'move' && drag.fieldId === field.id && 'is-dragging',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        draggable
                        role="button"
                        tabIndex={0}
                        aria-expanded={selected}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move'
                          e.dataTransfer.setData('text/plain', field.id)
                          setDrag({ kind: 'move', fieldId: field.id })
                        }}
                        onDragEnd={endDrag}
                        onDragOver={(e) => {
                          if (!drag) return
                          e.preventDefault()
                          e.stopPropagation()
                          const rect = e.currentTarget.getBoundingClientRect()
                          const after = e.clientY > rect.top + rect.height / 2
                          setDrop({ stepId: step.id, index: after ? index + 1 : index })
                        }}
                        onClick={() => setSelectedId(selected ? null : field.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setSelectedId(selected ? null : field.id)
                          }
                        }}
                      >
                        <Tooltip title="Kéo để sắp xếp">
                          <HolderOutlined className="eform-drag-handle" />
                        </Tooltip>
                        <Tooltip title={fieldTypeLabels[field.type]}>
                          <span className="eform-field-icon">{fieldTypeIcons[field.type]}</span>
                        </Tooltip>
                        <Typography.Text
                          style={{ flex: 1, minWidth: 0, margin: 0 }}
                          ellipsis={{ tooltip: field.label }}
                        >
                          {field.label || '(chưa có nhãn)'}
                        </Typography.Text>
                        {field.required && (
                          <Tooltip title="Bắt buộc">
                            <span className="eform-required">*</span>
                          </Tooltip>
                        )}
                        {field.visibleIf && (
                          <Tooltip title={problem ?? describeCondition(field.visibleIf, fields)}>
                            {problem ? (
                              <WarningOutlined className="eform-cond-warn" />
                            ) : (
                              <BranchesOutlined className="eform-cond" />
                            )}
                          </Tooltip>
                        )}
                        {/* Mũi tên mở/đóng panel sửa trường. Bỏ nút ↑↓ vì người dùng dễ nhầm là
                            mở/đóng; sắp xếp dùng kéo thả, chuyển bước dùng ô "Bước" trong panel. */}
                        <AppButton
                          size="sm"
                          variant="secondary-text"
                          tabIndex={-1}
                          aria-hidden
                          leadingIcon={<DownOutlined className="eform-expand" />}
                        />
                      </div>
                      {selected && (
                        <FieldEditor
                          field={field}
                          steps={schema.steps}
                          stepId={step.id}
                          conditionSources={fieldsBefore(schema, field.id)}
                          conditionProblem={problem}
                          onChange={(patch) => updateField(field.id, patch)}
                          onMoveToStep={(stepId) =>
                            update(
                              moveField(schema, field.id, {
                                stepId,
                                index: schema.steps.find((s) => s.id === stepId)!.fields.length,
                              }),
                            )
                          }
                          onDelete={() => deleteField(field.id)}
                        />
                      )}
                    </div>
                  )
                })}
                {drop?.stepId === step.id && drop.index === step.fields.length && (
                  <div className="eform-drop-line" />
                )}
                {step.fields.length === 0 && (
                  <div className="eform-empty-step">Kéo một loại trường từ bên trái vào đây</div>
                )}
              </div>
            </Card>
          ))}

          <AppButton
            block
            variant="secondary-dashed"
            leadingIcon={<PlusOutlined />}
            label="Thêm bước"
            onClick={() =>
              update({ ...schema, steps: [...schema.steps, createStep(schema.steps.length + 1)] })
            }
          />
        </div>

        <Card size="small" title="Xem trước" className="eform-preview">
          <h2 className="eform-preview-title">{schema.title}</h2>
          {schema.description && <p className="eform-muted">{schema.description}</p>}
          <FormRenderer
            schema={schema}
            submitLabel="Thử gửi"
            onSubmit={() => {
              message.info('Dữ liệu hợp lệ. Đây là bản xem trước nên không lưu bài nộp.')
            }}
          />
        </Card>
      </div>
    </div>
  )
}
