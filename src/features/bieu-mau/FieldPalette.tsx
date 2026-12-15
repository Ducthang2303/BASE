'use client'

/**
 * Bảng loại trường bên trái builder: kéo thả vào form, hoặc bấm để thêm sau trường đang chọn.
 * Cũng export `fieldTypeIcons` để hàng trường trong builder dùng cùng bộ icon.
 */
import {
  AlignLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CheckSquareOutlined,
  FontSizeOutlined,
  MailOutlined,
  NumberOutlined,
  PaperClipOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { fieldTypeLabels } from '@/core/utils/helpers/e-form-factory'
import type { FieldType } from '@/core/types/e-form'

export const fieldTypeIcons: Record<FieldType, React.ReactNode> = {
  text: <FontSizeOutlined />,
  textarea: <AlignLeftOutlined />,
  number: <NumberOutlined />,
  email: <MailOutlined />,
  date: <CalendarOutlined />,
  select: <UnorderedListOutlined />,
  radio: <CheckCircleOutlined />,
  checkbox: <CheckSquareOutlined />,
  file: <PaperClipOutlined />,
}

type Props = {
  onDragStart: (type: FieldType) => void
  onDragEnd: () => void
  onAdd: (type: FieldType) => void
}

export function FieldPalette({ onDragStart, onDragEnd, onAdd }: Props) {
  return (
    <aside className="eform-palette" aria-label="Loại trường">
      <p className="eform-palette-hint">Kéo hoặc bấm để thêm</p>
      <div className="eform-palette-list">
        {(Object.keys(fieldTypeLabels) as FieldType[]).map((type) => (
          <button
            key={type}
            type="button"
            className="eform-palette-item"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'copy'
              e.dataTransfer.setData('text/plain', type)
              onDragStart(type)
            }}
            onDragEnd={onDragEnd}
            onClick={() => onAdd(type)}
          >
            <span className="eform-palette-icon" aria-hidden>
              {fieldTypeIcons[type]}
            </span>
            <PaletteLabel text={fieldTypeLabels[type]} />
          </button>
        ))}
      </div>
    </aside>
  )
}

/** "Checkbox (chọn nhiều)" → tên chính + phần chú thích màu xám. Dùng cả ở modal thêm trường (điện thoại). */
export function PaletteLabel({ text }: { text: string }) {
  const i = text.indexOf(' (')
  if (i < 0) return <span>{text}</span>
  return (
    <span className="eform-palette-label">
      {text.slice(0, i)} <span className="eform-muted">{text.slice(i + 1)}</span>
    </span>
  )
}
