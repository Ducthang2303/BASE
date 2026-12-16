/**
 * Ô chọn một giá trị (cùng vai trò AppSelect bên web), dựng trên Select của gluestack-ui (./select):
 * bấm mở danh sách lựa chọn trượt từ đáy (Actionsheet), đúng thao tác quen thuộc trên điện thoại.
 * value null = chưa chọn; có `allLabel` thì thêm dòng đầu để bỏ chọn (vd "Tất cả tỉnh/thành").
 */
import Ionicons from '@expo/vector-icons/Ionicons'
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectScrollView,
  SelectTrigger,
} from './select'
import { colors } from '@/styles/theme'

export type SelectOption = { value: string; label: string }

type Props = {
  options: SelectOption[]
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  /** Nhãn dòng "bỏ chọn" đầu danh sách; không truyền thì không có dòng này. */
  allLabel?: string
  disabled?: boolean
}

/** Giá trị nội bộ của dòng "bỏ chọn" (Select của gluestack cần value là chuỗi). */
const ALL = '__all__'

export function AppSelect({ options, value, onChange, placeholder = 'Chọn', allLabel, disabled }: Props) {
  const label = options.find((o) => o.value === value)?.label
  return (
    <Select
      selectedValue={value ?? undefined}
      // Hiện nhãn đang chọn: Select của gluestack hiện value thô nếu không truyền.
      initialLabel={label}
      onValueChange={(v) => onChange(v === ALL ? null : v)}
      isDisabled={disabled}
    >
      <SelectTrigger className="h-11 rounded-lg border-line bg-white pr-3">
        <SelectInput placeholder={placeholder} value={label ?? ''} className="flex-1 text-base text-body" />
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </SelectTrigger>
      <SelectPortal>
        <SelectBackdrop />
        <SelectContent className="max-h-[70%] pb-6">
          <SelectDragIndicatorWrapper>
            <SelectDragIndicator />
          </SelectDragIndicatorWrapper>
          <SelectScrollView>
            {allLabel && <SelectItem label={allLabel} value={ALL} />}
            {options.map((o) => (
              <SelectItem key={o.value} label={o.label} value={o.value} />
            ))}
          </SelectScrollView>
        </SelectContent>
      </SelectPortal>
    </Select>
  )
}
