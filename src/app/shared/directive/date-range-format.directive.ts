import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
  inject,
} from '@angular/core'
import { NgControl } from '@angular/forms'

/** Range picker: commit giá trị khi blur khỏi toàn bộ picker, không format từng ký tự khi đang gõ. */
@Directive({
  selector: '[appDateRangeFormat]',
  standalone: true,
})
export class DateRangeFormatDirective implements AfterViewInit, OnDestroy {
  // year mode (yearrangepicker): input hiển thị "yyyy" (readonly, chọn qua panel) thay vì "dd/mm/yyyy" gõ tay —
  // parseDate luôn trả null với text này, khiến pending không bao giờ được set và commit() hiểu nhầm thành
  // "cả 2 rỗng" rồi tự xóa giá trị vừa chọn khi blur. Phải nhận diện đúng định dạng theo mode.
  @Input('appDateRangeFormatMode') mode: 'date' | 'year' = 'date'
  private inputs: HTMLInputElement[] = []
  private listeners: (() => void)[] = []
  // Track parsed dates independently — control.value is null until ng-zorro fires ngModelChange
  private pending: (Date | null)[] = [null, null]

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef)
  private readonly control = inject(NgControl)

  ngAfterViewInit(): void {
    this.inputs = Array.from(this.el.nativeElement.querySelectorAll('input'))
    this.inputs.forEach((input, index) => {
      const onBlur = (e: FocusEvent) => {
        this.syncPending(input, index)

        const next = e.relatedTarget as HTMLElement | null
        // Focus stayed in picker (e.g. navigating start → end input)
        if (next && this.el.nativeElement.contains(next)) return
        // Focus moved to calendar dropdown overlay
        if (next?.closest('.cdk-overlay-container')) return

        this.commit()
      }
      input.addEventListener('blur', onBlur)
      this.listeners.push(() => input.removeEventListener('blur', onBlur))
    })
  }

  /** Read input text into pending[index]; keep old value if text can't be parsed. */
  private syncPending(input: HTMLInputElement, index: number): void {
    const text = input.value.trim()
    if (!text) {
      this.pending[index] = null
      return
    }
    const date =
      this.mode === 'year' ? this.parseYear(text) : this.parseDate(text)
    if (date) this.pending[index] = date
  }

  /**
   * Only commit when the range is fully determined:
   * - both dates present → commit [start, end]
   * - both absent → commit null (clear)
   * - partial → leave picker's own ngModelChange in charge to avoid reset loop
   */
  private commit(): void {
    const [start, end] = this.pending
    if (start && end) {
      this.control.control?.setValue([start, end], { emitEvent: true })
    } else if (!start && !end) {
      this.control.control?.setValue(null, { emitEvent: true })
    }
  }

  private parseDate(text: string): Date | null {
    const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (!match) return null

    let day = Number(match[1])
    let month = Number(match[2])
    const year = Number(match[3])
    if (month < 1 || month > 12 || year < 1000 || year > 9999) return null

    const maxDays = new Date(year, month, 0).getDate()
    if (day < 1) day = 1
    if (day > maxDays) day = maxDays

    return new Date(year, month - 1, day, 12, 0, 0)
  }

  private parseYear(text: string): Date | null {
    const match = text.match(/^(\d{4})$/)
    return match ? new Date(Number(match[1]), 0, 1) : null
  }

  ngOnDestroy(): void {
    this.listeners.forEach((off) => off())
  }
}
