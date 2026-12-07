import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  inject,
} from '@angular/core'

@Directive({
  selector: '[appNumberOnly]',
  standalone: true,
})
export class NumberOnlyDirective {
  @Input() appNumberOnly: boolean = true // Có thể bật/tắt
  @Input() allowDecimal: boolean = false // Cho phép số thập phân
  @Input() allowNegative: boolean = false // Cho phép số âm
  @Input() maxLength: number = 0 // Giới hạn độ dài

  private regex!: RegExp
  private specialKeys: Array<string> = [
    'Backspace',
    'Tab',
    'End',
    'Home',
    'ArrowLeft',
    'ArrowRight',
    'Delete',
  ]

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef)

  constructor() {
    this.updateRegex()
  }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    this.updateRegex()
    const input = event.target as HTMLInputElement
    let value = input.value

    // Xử lý trường hợp số âm
    if (this.allowNegative && value === '-') {
      return
    }

    // Kiểm tra và làm sạch giá trị
    if (value && !this.regex.test(value)) {
      // Giữ lại phần hợp lệ
      const validChars = value.split('').filter((char) => this.regex.test(char))
      input.value = validChars.join('')

      // Emit input event
      input.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }

    // Giới hạn độ dài
    if (this.maxLength > 0 && value.length > this.maxLength) {
      input.value = value.slice(0, this.maxLength)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.appNumberOnly) return

    // Cho phép các phím đặc biệt
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return
    }

    // Cho phép Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if (event.ctrlKey || event.metaKey) {
      if (['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) {
        return
      }
    }

    // Xử lý số âm
    if (
      this.allowNegative &&
      event.key === '-' &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      const input = event.target as HTMLInputElement
      // Chỉ cho phép dấu âm ở đầu
      if (input.selectionStart !== 0 || input.value.includes('-')) {
        event.preventDefault()
      }
      return
    }

    // Xử lý số thập phân
    if (this.allowDecimal && event.key === '.') {
      const input = event.target as HTMLInputElement
      // Chỉ cho phép một dấu chấm
      if (input.value.includes('.')) {
        event.preventDefault()
      }
      return
    }

    // Chỉ cho phép số
    if (!/^\d+$/.test(event.key)) {
      event.preventDefault()
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    if (!this.appNumberOnly) return

    event.preventDefault()
    const clipboardData = event.clipboardData
    let pastedText = clipboardData?.getData('text') || ''

    // Làm sạch dữ liệu paste
    if (this.allowDecimal) {
      pastedText = pastedText.replace(/[^\d.-]/g, '')

      // Chỉ cho phép một dấu chấm và một dấu âm
      const parts = pastedText.split('.')
      if (parts.length > 2) {
        pastedText = parts[0] + '.' + parts.slice(1).join('')
      }

      if (pastedText.includes('-') && pastedText.indexOf('-') !== 0) {
        pastedText = pastedText.replace(/-/g, '')
      }
    } else if (this.allowNegative) {
      pastedText = pastedText.replace(/[^\d-]/g, '')
      if (pastedText.includes('-') && pastedText.indexOf('-') !== 0) {
        pastedText = pastedText.replace(/-/g, '')
      }
    } else {
      pastedText = pastedText.replace(/\D/g, '')
    }

    // Chèn dữ liệu đã làm sạch
    const input = event.target as HTMLInputElement
    const currentValue = input.value
    const selectionStart = input.selectionStart || 0
    const selectionEnd = input.selectionEnd || 0

    const newValue =
      currentValue.substring(0, selectionStart) +
      pastedText +
      currentValue.substring(selectionEnd)

    // Kiểm tra độ dài tối đa
    if (this.maxLength > 0 && newValue.length > this.maxLength) {
      input.value = newValue.slice(0, this.maxLength)
    } else {
      input.value = newValue
    }

    // Emit events
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }

  private updateRegex(): void {
    if (this.allowDecimal && this.allowNegative) {
      this.regex = /^[-]?\d*\.?\d*$/
    } else if (this.allowDecimal) {
      this.regex = /^\d*\.?\d*$/
    } else if (this.allowNegative) {
      this.regex = /^[-]?\d*$/
    } else {
      this.regex = /^\d*$/
    }
  }
}
