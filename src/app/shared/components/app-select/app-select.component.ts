import { CommonModule } from '@angular/common'
import {
  Component,
  Input,
  OnChanges,
  ViewEncapsulation,
  forwardRef,
} from '@angular/core'
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms'
import { NzFormModule } from 'ng-zorro-antd/form'
import { NzSelectModule } from 'ng-zorro-antd/select'
import { NzToolTipModule } from 'ng-zorro-antd/tooltip'

function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, (m) => (m === 'đ' ? 'd' : 'D'))
    .toLowerCase()
}

interface FilterableOption {
  nzLabel?: string | number | null
}

function accentInsensitiveFilter(
  input: string,
  option: FilterableOption
): boolean {
  return normalize(String(option?.nzLabel ?? '')).includes(normalize(input))
}

export interface SelectOption {
  label: string
  value: unknown
  icon?: string
  avatar?: string
  disabled?: boolean
}

export type SelectSize = 'sm' | 'md' | 'lg'
export type SelectVariant =
  'default' | 'icon-leading' | 'avatar-leading' | 'checkbox'

/** Giá trị nội bộ của option "Chọn tất cả" — không gửi lên API */
export const SELECT_ALL_OPTION_VALUE = '__app_select_all__'

@Component({
  selector: 'app-select',
  templateUrl: './app-select.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzSelectModule,
    NzToolTipModule,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppSelectComponent),
      multi: true,
    },
  ],
  styleUrls: ['./app-select.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AppSelectComponent implements ControlValueAccessor, OnChanges {
  @Input() label = ''
  @Input() placeholder = 'Chọn'
  @Input() options: SelectOption[] = []
  @Input() disabled = false
  @Input() errorMessage = ''
  @Input() size: SelectSize = 'md'
  @Input() variant: SelectVariant = 'default'
  @Input() multiple = false
  @Input() allowClear = true
  @Input() showLeadingIcon = false
  @Input() required = false
  @Input() showSearch = false
  @Input() filterOption: (input: string, option: FilterableOption) => boolean =
    accentInsensitiveFilter
  /** Thêm option "Chọn tất cả" ở đầu danh sách (chỉ dùng với multiple) */
  @Input() showSelectAll = false
  @Input() selectAllLabel = 'Chọn tất cả'
  // 2026-12-04: chữ khi đã chọn hết — trước đây luôn hiện "Chọn tất cả" dù bấm vào sẽ bỏ chọn (QH-STORY-15)
  @Input() deselectAllLabel = 'Bỏ chọn tất cả'

  get selectAllText(): string {
    return this.isAllSelected(this.value)
      ? this.deselectAllLabel
      : this.selectAllLabel
  }

  value: unknown = null
  onChange: (val: unknown) => void = () => {}
  onTouched: () => void = () => {}

  ngOnChanges(): void {
    if (this.multiple && (this.value === null || this.value === undefined)) {
      this.value = []
    }
  }

  get selectClasses(): string[] {
    return [
      'app-select',
      `app-select--${this.size}`,
      `app-select--${this.variant}`,
      this.showLeadingIcon ? 'app-select--leading' : '',
    ].filter(Boolean)
  }

  get dropdownClassName(): string[] {
    return [
      'app-select-dropdown',
      `app-select-dropdown--${this.size}`,
      `app-select-dropdown--${this.variant}`,
    ]
  }

  get nzSize(): 'small' | 'default' | 'large' {
    if (this.size === 'sm') return 'small'
    if (this.size === 'lg') return 'large'
    return 'default'
  }

  readonly selectAllOptionValue = SELECT_ALL_OPTION_VALUE

  get showSelectAllOption(): boolean {
    return (
      this.multiple &&
      this.showSelectAll &&
      this.options.length > 0 &&
      !this.disabled
    )
  }

  get selectAllOptionClass(): string {
    return [
      'app-select-option',
      'app-select-option--select-all',
      `app-select-option--${this.variant}`,
      `app-select-option--${this.size}`,
      this.isAllSelected(this.value) ? 'app-select-option--selected' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  private get selectableValues(): unknown[] {
    return this.options.filter((o) => !o.disabled).map((o) => o.value)
  }

  private isAllSelected(values: unknown): boolean {
    if (!Array.isArray(values) || this.selectableValues.length === 0)
      return false
    const set = new Set(values)
    return this.selectableValues.every((v) => set.has(v))
  }

  optionClass(opt: SelectOption): string {
    return [
      'app-select-option',
      `app-select-option--${this.variant}`,
      `app-select-option--${this.size}`,
      this.isOptionSelected(opt.value) ? 'app-select-option--selected' : '',
      opt.disabled ? 'app-select-option--disabled' : '',
      opt.value === SELECT_ALL_OPTION_VALUE
        ? 'app-select-option--select-all'
        : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  isOptionSelected(optionValue: unknown): boolean {
    if (optionValue === SELECT_ALL_OPTION_VALUE) {
      return this.isAllSelected(this.value)
    }
    if (this.multiple && Array.isArray(this.value)) {
      return this.value.some((value) => value === optionValue)
    }

    return this.value === optionValue
  }

  findOption(value: unknown): SelectOption | undefined {
    return this.options.find((option) => option.value === value)
  }

  // trackBy theo value: nếu consumer bind [options] qua getter (tạo mảng mới mỗi vòng CD), Angular
  // vẫn nhận diện được các option không đổi qua value để tái dùng DOM thay vì huỷ/dựng lại toàn bộ
  trackByValue(_index: number, opt: SelectOption): unknown {
    return opt.value
  }

  handleOpenChange(open: boolean): void {
    if (!open) {
      this.onTouched()
    }
  }

  writeValue(val: unknown): void {
    this.value = this.multiple && (val === null || val === undefined) ? [] : val
  }
  onNzModelChange(val: unknown): void {
    if (this.multiple && this.showSelectAll && Array.isArray(val)) {
      const raw = val as unknown[]
      const withoutSelectAll = raw.filter((v) => v !== SELECT_ALL_OPTION_VALUE)
      // nz-select toggle option ảo khi nhả chuột — giữ giá trị đã set ở mousedown
      if (
        raw.includes(SELECT_ALL_OPTION_VALUE) &&
        withoutSelectAll.length === 0
      ) {
        return
      }
      this.applyValue(withoutSelectAll)
      return
    }
    this.applyValue(val)
  }

  /** Chỉ xử lý khi nhấn xuống — tránh click (nhả chuột) toggle ngược lần 2 */
  onSelectAllPointerDown(event: Event): void {
    if (event instanceof KeyboardEvent && event.key === ' ') {
      event.preventDefault()
    }
    event.preventDefault()
    event.stopPropagation()
    if (!this.showSelectAllOption) return
    const next = this.isAllSelected(this.value)
      ? []
      : [...this.selectableValues]
    this.applyValue(next)
  }

  /** Chặn nz-select xử lý click sau mousedown (gây mất lựa chọn khi nhả chuột) */
  onSelectAllClick(event: Event): void {
    event.preventDefault()
    event.stopPropagation()
  }

  private applyValue(val: unknown): void {
    this.value = val
    this.onChange(val)
  }

  registerOnChange(fn: (val: unknown) => void): void {
    this.onChange = fn
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled
  }
}
