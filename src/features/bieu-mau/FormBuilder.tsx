'use client'

/**
 * Builder `/bieu-mau/[id]/sua` (3 cột): bảng loại trường | form đang thiết kế | xem trước.
 * Kéo thả: loại trường mới từ bảng trái hoặc sắp xếp/chuyển bước trường có sẵn (HTML5 drag & drop).
 * Thay đổi chỉ ghi khi bấm "Lưu form".
 *
 * Khổ điện thoại (≤ 860px, kể cả trong app): kéo thả HTML5 không chạy trên cảm ứng, nên CSS ẩn bảng
 * loại trường và cột xem trước, thay bằng nút "+" nổi (mở AddFieldModal), menu ⋮ trên mỗi trường
 * (Lên / Xuống / Chuyển bước / Xoá) và nút "Xem trước" mở màn phủ kín. Đổi bằng CSS theo độ rộng
 * nên trình duyệt điện thoại và app chạy giống nhau, không lệch hydrate. Xem docs/mobile-app.md.
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BranchesOutlined,
  DeleteOutlined,
  DownOutlined,
  EyeOutlined,
  HolderOutlined,
  MoreOutlined,
  PlusOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import {
  App,
  Card,
  Drawer,
  Dropdown,
  Popconfirm,
  Result,
  Space,
  Spin,
  Tag,
  Typography,
} from '@/shared/components/ui/antd'
// AppTooltip: trên cảm ứng bỏ tooltip để chạm 1 lần là bấm được (iOS nuốt lần chạm đầu).
import { AppTooltip } from '@/shared/components/ui/AppTooltip'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppInput } from '@/shared/components/ui/AppInput'
import { AppTextarea } from '@/shared/components/ui/AppTextarea'
import { allFields, describeCondition, fieldsBefore } from '@/core/utils/helpers/e-form-conditions'
import { createField, createStep, fieldTypeLabels } from '@/core/utils/helpers/e-form-factory'
import { getForm, saveForm, StorageFullError } from '@/core/services/e-form'
import type { FieldType, FormField, FormSchema } from '@/core/types/e-form'
import { AddFieldModal } from './AddFieldModal'
import { FieldEditor } from './FieldEditor'
import { FieldPalette, fieldTypeIcons } from './FieldPalette'
import { FormRenderer } from './FormRenderer'
import { useIsTouch } from '@/shared/hooks/useIsTouch'
import { useThemeVars } from './useThemeVars'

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

/**
 * Dòng mô tả ngắn dưới nhãn trường, vd "Radio · 2 lựa chọn · Hiện khi ...".
 * Trên điện thoại không có hover để xem tooltip, nên thông tin chính phải hiện sẵn.
 */
function summarizeField(field: FormField, fields: FormField[]): string {
  const typeName = fieldTypeLabels[field.type].replace(/ \(.*\)$/, '')
  const parts = [typeName]
  if (field.options) parts.push(`${field.options.length} lựa chọn`)
  if (field.type === 'file') parts.push(`tối đa ${field.maxFiles ?? 3} file`)
  if (field.visibleIf) parts.push(describeCondition(field.visibleIf, fields))
  return parts.join(' · ')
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
  // Biến --eform-* từ theme antd; gọi ở đầu component vì là hook (trước các return sớm).
  const themeVars = useThemeVars()
  // Cảm ứng: bỏ tooltip của nhãn bị cắt (iOS nuốt lần chạm đầu); dòng mô tả bên dưới đã hiện sẵn.
  const touch = useIsTouch()
  const [schema, setSchema] = useState<FormSchema | null | undefined>(undefined)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [drop, setDrop] = useState<DropTarget | null>(null)
  // Khổ điện thoại: modal thêm trường và màn xem trước phủ kín.
  const [addOpen, setAddOpen] = useState(false)
  const [addTarget, setAddTarget] = useState<DropTarget | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewStep, setPreviewStep] = useState(0)
  // Đổi key để dựng lại renderer xem trước = xoá câu trả lời thử (renderer giữ form bên trong).
  const [previewKey, setPreviewKey] = useState(0)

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
          <Link href="/bieu-mau">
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
    // Cuộn tới trường mới (đang mở panel sửa): trên điện thoại nó thường nằm ngoài màn hình.
    requestAnimationFrame(() =>
      document.getElementById(`eform-field-${field.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
  }

  /** Vị trí thêm mặc định: ngay sau trường đang chọn, nếu không thì cuối bước cuối. */
  const defaultTarget = (): DropTarget => {
    const step = schema.steps.find((s) => s.fields.some((f) => f.id === selectedId))
    if (step) return { stepId: step.id, index: step.fields.findIndex((f) => f.id === selectedId) + 1 }
    const last = schema.steps[schema.steps.length - 1]
    return { stepId: last.id, index: last.fields.length }
  }

  /** Bấm ở bảng loại trường (máy tính). */
  const addFromPalette = (type: FieldType) => addField(type, defaultTarget())

  /**
   * Lên/Xuống một vị trí (menu ⋮, thay kéo thả trên điện thoại). Ở đầu/cuối bước thì sang
   * cuối bước trước / đầu bước sau, để đi được qua mọi vị trí chỉ bằng hai nút này.
   */
  const moveBy = (fieldId: string, dir: -1 | 1) => {
    const stepIndex = schema.steps.findIndex((s) => s.fields.some((f) => f.id === fieldId))
    const step = schema.steps[stepIndex]
    const index = step.fields.findIndex((f) => f.id === fieldId)
    let target: DropTarget | null = null
    // moveField nhận vị trí tính TRƯỚC khi bỏ trường ra, nên xuống 1 bậc là index + 2.
    if (dir === -1 && index > 0) target = { stepId: step.id, index: index - 1 }
    else if (dir === 1 && index < step.fields.length - 1) target = { stepId: step.id, index: index + 2 }
    else if (dir === -1 && stepIndex > 0) {
      const prev = schema.steps[stepIndex - 1]
      target = { stepId: prev.id, index: prev.fields.length }
    } else if (dir === 1 && stepIndex < schema.steps.length - 1) {
      target = { stepId: schema.steps[stepIndex + 1].id, index: 0 }
    }
    if (target) update(moveField(schema, fieldId, target))
  }

  const moveToStep = (fieldId: string, stepId: string) =>
    update(
      moveField(schema, fieldId, {
        stepId,
        index: schema.steps.find((s) => s.id === stepId)!.fields.length,
      }),
    )

  const openPreview = () => {
    // Mở thẳng tới bước của trường đang chọn để xem ngay chỗ vừa sửa.
    const index = schema.steps.findIndex((s) => s.fields.some((f) => f.id === selectedId))
    if (index >= 0) setPreviewStep(index)
    setPreviewOpen(true)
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


  return (
    <div style={themeVars}>
      <div className="eform-toolbar">
        <Space>
          <Link href="/bieu-mau">← Danh sách form</Link>
          {dirty && <Tag color="orange">Chưa lưu</Tag>}
        </Space>
        <Space>
          <AppButton
            className="eform-mobile-only"
            variant="secondary-outline"
            leadingIcon={<EyeOutlined />}
            label="Xem trước"
            onClick={openPreview}
          />
          <Link href={`/bieu-mau/${schema.id}`} className="eform-desktop-only">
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
                    <AppTooltip title="Xoá bước">
                      <AppButton variant="danger-text" leadingIcon={<DeleteOutlined />} aria-label="Xoá bước" />
                    </AppTooltip>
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
                  const isFirst = stepIndex === 0 && index === 0
                  const isLast = stepIndex === schema.steps.length - 1 && index === step.fields.length - 1
                  return (
                    <div key={field.id}>
                      {drop?.stepId === step.id && drop.index === index && (
                        <div className="eform-drop-line" />
                      )}
                      <div
                        id={`eform-field-${field.id}`}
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
                        <AppTooltip title="Kéo để sắp xếp">
                          <HolderOutlined className="eform-drag-handle" />
                        </AppTooltip>
                        <AppTooltip title={fieldTypeLabels[field.type]}>
                          <span className="eform-field-icon">{fieldTypeIcons[field.type]}</span>
                        </AppTooltip>
                        <div className="eform-field-text">
                          <Typography.Text style={{ margin: 0 }} ellipsis={{ tooltip: touch ? false : field.label }}>
                            {field.label || '(chưa có nhãn)'}
                          </Typography.Text>
                          <span className="eform-field-summary">
                            {problem ?? summarizeField(field, fields)}
                          </span>
                        </div>
                        {field.required && (
                          <AppTooltip title="Bắt buộc">
                            <span className="eform-required">*</span>
                          </AppTooltip>
                        )}
                        {field.visibleIf && (
                          <AppTooltip title={problem ?? describeCondition(field.visibleIf, fields)}>
                            {problem ? (
                              <WarningOutlined className="eform-cond-warn" />
                            ) : (
                              <BranchesOutlined className="eform-cond" />
                            )}
                          </AppTooltip>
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
                        {/* Menu ⋮ thay kéo thả trên cảm ứng; hiện cả trên máy tính cho người dùng bàn phím.
                            Chặn click lan lên hàng để mở menu không đồng thời mở/đóng panel sửa. */}
                        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                          <Dropdown
                            trigger={['click']}
                            menu={{
                              items: [
                                { key: 'up', label: 'Lên', disabled: isFirst },
                                { key: 'down', label: 'Xuống', disabled: isLast },
                                ...(schema.steps.length > 1
                                  ? [
                                      {
                                        key: 'step',
                                        label: 'Chuyển sang bước',
                                        children: schema.steps
                                          .filter((s) => s.id !== step.id)
                                          .map((s) => ({ key: `step:${s.id}`, label: s.title })),
                                      },
                                    ]
                                  : []),
                                { type: 'divider' as const },
                                { key: 'delete', label: 'Xoá trường', danger: true },
                              ],
                              onClick: ({ key }) => {
                                if (key === 'up') moveBy(field.id, -1)
                                else if (key === 'down') moveBy(field.id, 1)
                                else if (key === 'delete') deleteField(field.id)
                                else if (key.startsWith('step:')) moveToStep(field.id, key.slice(5))
                              },
                            }}
                          >
                            <AppButton
                              size="sm"
                              variant="secondary-text"
                              leadingIcon={<MoreOutlined />}
                              aria-label={`Thao tác với trường ${field.label}`}
                            />
                          </Dropdown>
                        </span>
                      </div>
                      {selected && (
                        <FieldEditor
                          field={field}
                          steps={schema.steps}
                          stepId={step.id}
                          conditionSources={fieldsBefore(schema, field.id)}
                          conditionProblem={problem}
                          onChange={(patch) => updateField(field.id, patch)}
                          onMoveToStep={(stepId) => moveToStep(field.id, stepId)}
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
                  <>
                    <div className="eform-empty-step eform-desktop-only">
                      Kéo một loại trường từ bên trái vào đây
                    </div>
                    {/* Điện thoại: không có bảng bên trái để kéo, bấm để mở modal thêm vào bước này. */}
                    <button
                      type="button"
                      className="eform-empty-step eform-mobile-only"
                      onClick={() => {
                        setSelectedId(null)
                        setAddTarget({ stepId: step.id, index: 0 })
                        setAddOpen(true)
                      }}
                    >
                      Bấm để thêm trường vào bước này
                    </button>
                  </>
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

        <Card size="small" title="Xem trước" className="eform-preview eform-desktop-only">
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

      {/* ===== Khổ điện thoại ===== */}
      <AppButton
        className="eform-fab eform-mobile-only"
        size="lg"
        circle
        // Đặt inline: class .ant-btn của antd tự đặt position: relative và cỡ nút tròn, đè CSS ngoài.
        // Vị trí (right/bottom, chừa thanh home) vẫn ở .eform-fab trong globals.css.
        style={{ position: 'fixed', width: 56, height: 56, fontSize: 22 }}
        leadingIcon={<PlusOutlined />}
        aria-label="Thêm trường"
        onClick={() => {
          setAddTarget(null)
          setAddOpen(true)
        }}
      />
      <AddFieldModal
        open={addOpen}
        steps={schema.steps}
        defaultTarget={addTarget ?? defaultTarget()}
        onClose={() => setAddOpen(false)}
        onPick={(type, target) => {
          setAddOpen(false)
          addField(type, target)
        }}
      />
      {/* Drawer phủ kín thay vì tab: đóng lại vẫn ở đúng chỗ đang sửa. Không huỷ nội dung khi đóng
          để câu trả lời thử còn giữ, sửa điều kiện xong mở lại thấy ngay kết quả. */}
      <Drawer
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        placement="bottom"
        size="100%"
        title="Xem trước"
        extra={
          <AppButton
            variant="secondary-text"
            size="sm"
            label="Xoá câu trả lời"
            onClick={() => {
              setPreviewKey((k) => k + 1)
              setPreviewStep(0)
            }}
          />
        }
        // Chừa tai thỏ / thanh trạng thái: Drawer phủ cả màn hình nên header nằm sát mép trên.
        styles={{ header: { paddingTop: 'calc(16px + env(safe-area-inset-top))' } }}
      >
        <div style={themeVars}>
          <h2 className="eform-preview-title">{schema.title}</h2>
          {schema.description && <p className="eform-muted">{schema.description}</p>}
          <FormRenderer
            key={previewKey}
            schema={schema}
            submitLabel="Thử gửi"
            step={previewStep}
            onStepChange={setPreviewStep}
            onSubmit={() => {
              message.info('Dữ liệu hợp lệ. Đây là bản xem trước nên không lưu bài nộp.')
            }}
          />
        </div>
      </Drawer>
    </div>
  )
}
