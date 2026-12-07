'use client'

/**
 * Bảng chọn loại trường để thêm (bottom sheet: trượt từ đáy lên như app điện thoại, gần tầm ngón cái),
 * dùng cho builder ở khổ điện thoại (≤ 860px), nơi kéo thả không chạy trên cảm ứng và lưới loại trường
 * chiếm quá nhiều chỗ. Mở bằng nút "+" nổi nên không phải cuộn tìm nút.
 * Dòng "Vào bước [Bước] / Thêm sau [Trường]" cho đổi vị trí ngay trong modal; mặc định do builder truyền vào
 * (sau trường đang chọn, hoặc cuối bước cuối).
 */
import { useState } from 'react'
import { Drawer } from '@/shared/components/ui/antd'
import { AppSelect } from '@/shared/components/ui/AppSelect'
import { fieldTypeLabels } from '@/core/utils/helpers/e-form-factory'
import type { FieldType, FormStep } from '@/core/types/e-form'
import { fieldTypeIcons, PaletteLabel } from './FieldPalette'
import { useThemeVars } from './useThemeVars'

/** Vị trí chèn: bước + chỉ số trong bước (0 = đầu bước). */
export type InsertTarget = { stepId: string; index: number }

type Props = {
  open: boolean
  steps: FormStep[]
  /** Vị trí mặc định mỗi lần mở. */
  defaultTarget: InsertTarget
  onPick: (type: FieldType, target: InsertTarget) => void
  onClose: () => void
}

const START = '__start'

export function AddFieldModal({ open, steps, defaultTarget, onPick, onClose }: Props) {
  return (
    // Drawer đáy thay AppModal: modal nổi giữa màn hình không giống thao tác quen thuộc trên điện thoại.
    // size="auto": cao theo nội dung; bo góc trên + chừa thanh home của iPhone bằng style inline
    // (không override class .ant-* trong globals.css).
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      size="auto"
      title="Thêm trường"
      destroyOnHidden
      styles={{
        wrapper: { borderRadius: '16px 16px 0 0', overflow: 'hidden', maxHeight: '85vh' },
        body: { paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' },
      }}
    >
      {/* Tách phần thân để state vị trí khởi tạo lại từ defaultTarget mỗi lần mở
          (Drawer huỷ nội dung khi đóng). */}
      {open && <Body steps={steps} defaultTarget={defaultTarget} onPick={onPick} />}
    </Drawer>
  )
}

function Body({ steps, defaultTarget, onPick }: Omit<Props, 'open' | 'onClose'>) {
  const [target, setTarget] = useState(defaultTarget)
  const step = steps.find((s) => s.id === target.stepId) ?? steps[0]
  const afterField = target.index > 0 ? step.fields[target.index - 1] : undefined
  // Modal render qua portal, ra ngoài phần tử bọc của builder → gắn lại biến màu theme.
  const themeVars = useThemeVars()

  return (
    <div className="eform-add-modal" style={themeVars}>
      <div className="eform-add-target">
        {steps.length > 1 && <span className="eform-muted">Vào bước</span>}
        {steps.length > 1 && (
          <AppSelect
            aria-label="Bước"
            allowClear={false}
            popupMatchSelectWidth={false}
            value={step.id}
            options={steps.map((s) => ({ value: s.id, label: s.title }))}
            // Đổi bước thì thêm vào cuối bước đó: thường người ta thêm tiếp nối nội dung đã có.
            onChange={(v) => {
              const next = steps.find((s) => s.id === v)
              if (next) setTarget({ stepId: next.id, index: next.fields.length })
            }}
          />
        )}
        <span className="eform-muted">Thêm sau</span>
        <AppSelect
          aria-label="Sau trường"
          allowClear={false}
          popupMatchSelectWidth={false}
          value={afterField?.id ?? START}
          options={[
            { value: START, label: '(đầu bước)' },
            ...step.fields.map((f) => ({ value: f.id, label: f.label || '(chưa có nhãn)' })),
          ]}
          onChange={(v) =>
            setTarget({ stepId: step.id, index: step.fields.findIndex((f) => f.id === v) + 1 })
          }
        />
      </div>

      <div className="eform-add-grid">
        {(Object.keys(fieldTypeLabels) as FieldType[]).map((type) => (
          <button
            key={type}
            type="button"
            className="eform-palette-item"
            onClick={() => onPick(type, { stepId: step.id, index: target.index })}
          >
            <span className="eform-palette-icon" aria-hidden>
              {fieldTypeIcons[type]}
            </span>
            <PaletteLabel text={fieldTypeLabels[type]} />
          </button>
        ))}
      </div>
    </div>
  )
}
