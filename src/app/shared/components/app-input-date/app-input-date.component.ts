import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  forwardRef,
} from '@angular/core'
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms'
import {
  DisabledTimeFn,
  NzDatePickerComponent,
  NzDatePickerModule,
} from 'ng-zorro-antd/date-picker'
import { DateFormatDirective } from '../../directive/date-format.directive'
import { DateRangeFormatDirective } from '../../directive/date-range-format.directive'

export type AppInputDateType =
  | 'datepicker'
  | 'daterangepicker'
  | 'monthpicker'
  | 'yearpicker'
  | 'yearrangepicker'
type DateInputModel = string | Date | Date[] | null

@Component({
  selector: 'app-input-date',
  templateUrl: './app-input-date.component.html',
  styleUrl: './app-input-date.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzDatePickerModule,
    DateFormatDirective,
    DateRangeFormatDirective,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputDateComponent),
      multi: true,
    },
  ],
})
export class AppInputDateComponent implements ControlValueAccessor {
  @Input() label = ''
  @Input() placeholder: string | [string, string] = 'DD/MM/YYYY'
  @Input() type: AppInputDateType = 'datepicker'
  @Input() size: 'sm' | 'md' | 'lg' = 'md'
  @Input() disabled = false
  @Input() required = false
  @Input() error = false
  @Input() errorMessage = ''
  @Input() format = 'dd/MM/yyyy'
  @Input() showTime = false
  @Input() dropdownClassName = 'app-date-picker-dropdown'
  @Input() disabledDate: (date: Date) => boolean = () => false
  @Input() disabledTime: DisabledTimeFn | null = null

  @Output() valueChange = new EventEmitter<string>()

  @ViewChild(NzDatePickerComponent) set datePicker(
    picker: NzDatePickerComponent | undefined
  ) {
    this.patchDatePickerClose(picker)
  }

  pickerValue: Date | Date[] | null = null
  onChange: (val: string) => void = () => {}
  onTouched: () => void = () => {}
  private patchedPicker: NzDatePickerComponent | null = null

  get isRangePicker(): boolean {
    return this.type === 'daterangepicker' || this.type === 'yearrangepicker'
  }

  get isMonthPicker(): boolean {
    return this.type === 'monthpicker'
  }

  get isYearPicker(): boolean {
    return this.type === 'yearpicker'
  }

  get isYearRangePicker(): boolean {
    return this.type === 'yearrangepicker'
  }

  /** Chỉ khóa bàn phím với month/year picker; date & date+time cho nhập DD/MM/YYYY [HH:mm] */
  get isInputReadOnly(): boolean {
    return this.isMonthPicker || this.isYearPicker || this.isYearRangePicker
  }

  /** nz-range-picker tự nhân đôi nzMode thành [mode, mode] cho 2 panel — chỉ cần truyền 1 giá trị */
  get rangeMode(): 'date' | 'year' {
    return this.isYearRangePicker ? 'year' : 'date'
  }

  get rangeFormat(): string {
    return this.isYearRangePicker ? 'yyyy' : this.format
  }

  get effectiveFormat(): string {
    return this.showTime ? 'dd/MM/yyyy HH:mm' : this.format
  }

  get nzShowTimeConfig(): boolean | object {
    return this.showTime ? { nzFormat: 'HH:mm' } : false
  }

  get singlePlaceholderWithTime(): string {
    const base = Array.isArray(this.placeholder)
      ? this.placeholder[0]
      : this.placeholder
    return this.showTime && base === 'DD/MM/YYYY' ? 'DD/MM/YYYY HH:mm' : base
  }

  get hostClass(): string {
    return [
      'date-input',
      `date-input--${this.size}`,
      `date-input--${this.type}`,
      this.error ? 'date-input--error' : '',
      this.disabled ? 'date-input--disabled' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  get pickerDropdownClassName(): string {
    return [this.dropdownClassName, `${this.dropdownClassName}--${this.type}`]
      .filter(Boolean)
      .join(' ')
  }

  get singlePlaceholder(): string {
    return Array.isArray(this.placeholder)
      ? this.placeholder[0]
      : this.placeholder
  }

  get rangePlaceholder(): [string, string] {
    return Array.isArray(this.placeholder)
      ? this.placeholder
      : [this.placeholder, this.placeholder]
  }

  writeValue(value: DateInputModel): void {
    this.pickerValue = this.toPickerValue(value)
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled
  }

  onPickerChange(value: Date | Date[] | null): void {
    // 2026-10-16: nz-date-picker phát ngModelChange cả khi chỉ mở rồi đóng popup mà chưa chọn ngày (giá trị vẫn rỗng) → màn danh sách gọi API lọc thừa;
    // chỉ báo thay đổi khi giá trị đã định dạng thật sự khác lần trước
    const truoc = this.formatValue(this.pickerValue)
    const formatted = this.formatValue(value)
    this.pickerValue = value
    if (formatted === truoc) return
    this.onChange(formatted)
    this.valueChange.emit(formatted)
  }

  markTouched(isOpen: boolean): void {
    if (!isOpen) {
      this.onTouched()
    }
  }

  private toPickerValue(value: DateInputModel): Date | Date[] | null {
    if (!value) return null
    if (value instanceof Date) return value
    if (Array.isArray(value)) return value

    if (this.isRangePicker) {
      const parse = this.isYearRangePicker
        ? this.parseYear.bind(this)
        : this.parseDate.bind(this)
      const [start, end] = value.split(' - ').map((item) => parse(item.trim()))
      return start && end ? [start, end] : null
    }

    if (this.isYearPicker) return this.parseYear(value)
    if (this.isMonthPicker) return this.parseMonth(value)
    return this.parseDate(value)
  }

  private formatValue(value: Date | Date[] | null): string {
    if (!value) return ''
    if (Array.isArray(value)) {
      const [start, end] = value
      if (!start || !end) return ''
      return this.isYearRangePicker
        ? `${start.getFullYear()} - ${end.getFullYear()}`
        : `${this.formatDate(start)} - ${this.formatDate(end)}`
    }

    if (this.isYearPicker) return `${value.getFullYear()}`
    if (this.isMonthPicker)
      return `${`${value.getMonth() + 1}`.padStart(2, '0')}/${value.getFullYear()}`
    return this.formatDate(value)
  }

  private formatDate(date: Date): string {
    const day = `${date.getDate()}`.padStart(2, '0')
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const base = `${day}/${month}/${date.getFullYear()}`
    if (this.showTime) {
      const h = `${date.getHours()}`.padStart(2, '0')
      const m = `${date.getMinutes()}`.padStart(2, '0')
      return `${base} ${h}:${m}`
    }
    return base
  }

  private parseDate(value: string): Date | null {
    const match = value
      .trim()
      .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/)
    if (!match) return null

    const day = Number(match[1])
    const month = Number(match[2])
    const year = Number(match[3])
    const hours = match[4] !== undefined ? Number(match[4]) : 0
    const minutes = match[5] !== undefined ? Number(match[5]) : 0
    const date = new Date(year, month - 1, day, hours, minutes)

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null
    }

    return date
  }

  private parseMonth(value: string): Date | null {
    const match = value.trim().match(/^(\d{1,2})\/(\d{4})$/)
    if (!match) return this.parseDate(value)

    const month = Number(match[1])
    const year = Number(match[2])
    const date = new Date(year, month - 1, 1)

    return month >= 1 && month <= 12 ? date : null
  }

  private parseYear(value: string): Date | null {
    const match = value.trim().match(/^(\d{4})$/)
    return match ? new Date(Number(match[1]), 0, 1) : this.parseDate(value)
  }

  private patchDatePickerClose(
    picker: NzDatePickerComponent | undefined
  ): void {
    if (!picker || picker === this.patchedPicker) return

    const pickerRef = picker as NzDatePickerComponent & {
      panel?: { isAllowed: (value: unknown, isBoth?: boolean) => boolean }
      close: () => void
      checkAndClose: () => void
    }
    const checkAndClose = pickerRef.checkAndClose.bind(pickerRef)

    pickerRef.checkAndClose = () => {
      if (!pickerRef.panel) {
        pickerRef.close()
        return
      }

      checkAndClose()
    }

    this.patchedPicker = picker
  }
}
