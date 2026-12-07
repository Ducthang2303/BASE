import {
  Component,
  EventEmitter,
  Input,
  Output,
  forwardRef,
} from '@angular/core'
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms'
import { CommonModule } from '@angular/common'
import { AppButtonComponent } from '../app-button/app-button.component'

export interface CountryCode {
  code: string
  dialCode: string
  flag?: string
}

export type AppInputType =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'
  | 'link'
  | 'money'
  | 'phone'
  | 'unit'
  | 'action'

@Component({
  selector: 'app-input',
  templateUrl: './app-input.component.html',
  styleUrl: './app-input.component.scss',
  standalone: true,
  // 2026-12-01: AppButtonComponent cho nút x khi clearable
  imports: [CommonModule, FormsModule, AppButtonComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true,
    },
  ],
})
export class AppInputComponent implements ControlValueAccessor {
  @Input() label = ''
  @Input() placeholder = ''
  @Input() type: AppInputType = 'text'
  @Input() size: 'sm' | 'md' | 'lg' = 'md'
  @Input() disabled = false
  @Input() required = false
  @Input() error = false
  @Input() errorMessage = ''
  @Input() leadingIcon = ''
  @Input() maxLength = 255
  @Input() prefix = 'http://'
  @Input() unit = 'cm'
  @Input() unitOptions: string[] = []
  @Input() currency = 'VND'
  @Input() currencyOptions: string[] = []
  @Input() country = 'VN'
  @Input() dialCode = '+84'
  @Input() countryOptions: CountryCode[] = []
  @Input() actionLabel = 'Sao chép'
  @Input() actionIcon = ''
  @Input() toggleIcon = '/images/login/eye-off.svg'
  @Input() autocomplete = 'off'
  // 2026-12-01: hiện nút x xóa nhanh nội dung (chỉ áp cho input thường, không split/password/leadingIcon)
  @Input() clearable = false

  @Output() unitChange = new EventEmitter<string>()
  @Output() currencyChange = new EventEmitter<string>()
  @Output() countryChange = new EventEmitter<CountryCode>()
  @Output() action = new EventEmitter<string>()

  value = ''
  showPassword = false
  isUnitOpen = false
  isCurrencyOpen = false
  isCountryOpen = false
  onChange: (val: string) => void = () => {}
  onTouched: () => void = () => {}

  get isSplitInput(): boolean {
    return ['link', 'money', 'phone', 'unit', 'action'].includes(this.type)
  }

  get nativeType(): string {
    if (this.type === 'link') return 'url'
    if (this.type === 'phone') return 'tel'
    if (['money', 'unit', 'action'].includes(this.type)) return 'text'
    if (this.type === 'password') return this.showPassword ? 'text' : 'password'
    return this.type
  }

  get inputClass(): string {
    return [
      'inp',
      this.size === 'sm' ? 'inp-sm' : '',
      this.size === 'lg' ? 'inp-lg' : '',
      this.error ? 'inp--error' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  get wrapClass(): string {
    return [
      'inp-wrap',
      this.size === 'sm' ? 'inp-wrap-sm' : '',
      this.size === 'lg' ? 'inp-wrap-lg' : '',
      this.error ? 'inp-wrap--error' : '',
      this.disabled ? 'inp-wrap--disabled' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  writeValue(val: string): void {
    this.value = val ?? ''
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

  // 2026-12-01: nút x — đẩy '' qua onChange để ngModelChange của màn cha chạy lại filter
  onClear(): void {
    this.value = ''
    this.onChange('')
  }

  onInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value
    this.onChange(this.value)
  }

  selectUnit(unit: string): void {
    this.unit = unit
    this.unitChange.emit(unit)
    this.isUnitOpen = false
  }

  selectCurrency(currency: string): void {
    this.currency = currency
    this.currencyChange.emit(currency)
    this.isCurrencyOpen = false
  }

  selectCountry(country: CountryCode): void {
    this.country = country.code
    this.dialCode = country.dialCode
    this.countryChange.emit(country)
    this.isCountryOpen = false
  }

  onActionClick(): void {
    if (this.disabled) return
    this.action.emit(this.value)
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword
  }
}
