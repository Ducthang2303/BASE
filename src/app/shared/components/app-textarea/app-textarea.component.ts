import { Component, Input, forwardRef } from '@angular/core'
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-textarea',
  templateUrl: './app-textarea.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppTextareaComponent),
      multi: true,
    },
  ],
})
export class AppTextareaComponent implements ControlValueAccessor {
  @Input() label = ''
  @Input() placeholder = ''
  @Input() size: 'sm' | 'md' = 'md'
  @Input() disabled = false
  @Input() required = false
  @Input() error = false
  @Input() errorMessage = ''
  @Input() rows = 4
  @Input() maxLength = 2000

  value = ''
  onChange: (val: string) => void = () => {}
  onTouched: () => void = () => {}

  get areaClass(): string {
    return [
      'inp-area',
      this.size === 'sm' ? 'inp-area--sm' : '',
      this.error ? 'inp-area--error' : '',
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

  onInput(event: Event): void {
    this.value = (event.target as HTMLTextAreaElement).value
    this.onChange(this.value)
  }
}
