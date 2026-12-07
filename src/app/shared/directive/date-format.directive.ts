import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
  inject,
} from '@angular/core'
import { NgControl } from '@angular/forms'

/**
 * Cho phép gõ trực tiếp DD/MM/YYYY [HH:mm] — chỉ commit khi blur, không format từng ký tự
 * (tránh xung đột với nz-date-picker làm nhảy con trỏ).
 */
@Directive({
  selector: '[appDateFormat]',
  standalone: true,
})
export class DateFormatDirective implements AfterViewInit, OnDestroy {
  @Input() appDateFormatIncludeTime = false

  private inputEl: HTMLInputElement | null = null
  private unbind: (() => void) | null = null

  private readonly control = inject(NgControl)
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef)

  ngAfterViewInit(): void {
    this.attachInput(this.el.nativeElement.querySelector('input'))
  }

  private attachInput(input: HTMLInputElement | null): void {
    if (!input || input === this.inputEl) return
    this.unbind?.()
    this.inputEl = input

    const onBlur = () => this.commitFromInput(input)
    input.addEventListener('blur', onBlur)
    this.unbind = () => input.removeEventListener('blur', onBlur)
  }

  private commitFromInput(input: HTMLInputElement): void {
    const text = input.value.trim()
    if (!text) {
      this.control.control?.setValue(null, { emitEvent: true })
      return
    }

    const date = this.parseTyped(text)
    if (date) {
      this.control.control?.setValue(date, { emitEvent: true })
    }
  }

  private parseTyped(text: string): Date | null {
    const slashMatch = text.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/
    )
    if (slashMatch) {
      return this.toDate(
        slashMatch[1],
        slashMatch[2],
        slashMatch[3],
        slashMatch[4] ?? '0',
        slashMatch[5] ?? '0'
      )
    }

    const digits = text.replace(/[^0-9]/g, '')
    if (this.appDateFormatIncludeTime) {
      if (digits.length >= 12) {
        return this.toDate(
          digits.slice(0, 2),
          digits.slice(2, 4),
          digits.slice(4, 8),
          digits.slice(8, 10),
          digits.slice(10, 12)
        )
      }
      if (digits.length >= 8) {
        return this.toDate(
          digits.slice(0, 2),
          digits.slice(2, 4),
          digits.slice(4, 8),
          '0',
          '0'
        )
      }
      return null
    }

    if (digits.length >= 8) {
      return this.toDate(
        digits.slice(0, 2),
        digits.slice(2, 4),
        digits.slice(4, 8),
        '12',
        '0'
      )
    }
    return null
  }

  private toDate(
    dayStr: string,
    monthStr: string,
    yearStr: string,
    hourStr = '0',
    minuteStr = '0'
  ): Date | null {
    let day = Number(dayStr)
    let month = Number(monthStr)
    const year = Number(yearStr)
    let hours = Number(hourStr)
    let minutes = Number(minuteStr)

    if (month < 1 || month > 12 || year < 1000 || year > 9999) return null
    if (hours > 23) hours = 23
    if (minutes > 59) minutes = 59

    const maxDays = new Date(year, month, 0).getDate()
    if (day < 1) day = 1
    if (day > maxDays) day = maxDays

    const date = new Date(year, month - 1, day, hours, minutes, 0, 0)
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null
    }
    return date
  }

  ngOnDestroy(): void {
    this.unbind?.()
  }
}
