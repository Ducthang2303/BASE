import {
  Directive,
  ElementRef,
  HostListener,
  forwardRef,
  inject,
} from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'

// Tự trim khoảng trắng đầu/cuối khi blur
@Directive({
  selector: '[appTrim]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TrimDirective),
      multi: true,
    },
  ],
})
export class TrimDirective implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef)
  private onChange: (value: string) => void = () => {}
  private onTouched: () => void = () => {}

  @HostListener('input', ['$event.target.value'])
  onInput(value: string): void {
    this.onChange(value)
  }

  @HostListener('blur')
  onBlur(): void {
    const input = this.el.nativeElement
    const trimmedValue = input.value.trim()
    if (input.value !== trimmedValue) {
      input.value = trimmedValue
      this.onChange(trimmedValue)
    }
    this.onTouched()
  }

  writeValue(value: string | null): void {
    this.el.nativeElement.value = value || ''
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled
  }
}
