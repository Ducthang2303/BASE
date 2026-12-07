import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core'
import { AppButtonComponent } from '../app-button/app-button.component'
import { AppModalComponent } from '../app-modal/app-modal.component'

@Component({
  selector: 'app-modal-confirm',
  templateUrl: './modal-confirm.component.html',
  styleUrl: './modal-confirm.component.scss',
  standalone: true,
  imports: [CommonModule, AppModalComponent, AppButtonComponent],
  encapsulation: ViewEncapsulation.None,
})
export class ModalConfirmComponent {
  @Input() isVisible = false
  @Input() title = 'Xác nhận'
  @Input() content = 'Bạn có chắc chắn muốn thực hiện thao tác này?'
  @Input() messagePrefix = ''
  @Input() highlightText = ''
  @Input() messageSuffix = ''
  @Input() cancelText = 'Hủy bỏ'
  @Input() confirmText = 'Xác nhận'
  @Input() icon = '/icons/modal/trash-white.svg'
  @Input() iconAlt = ''
  @Input() isLoading = false

  @Output() confirm = new EventEmitter<void>()
  @Output() cancel = new EventEmitter<void>()

  get hasStructuredMessage(): boolean {
    return Boolean(
      this.messagePrefix || this.highlightText || this.messageSuffix
    )
  }

  onConfirm(): void {
    this.confirm.emit()
  }
  onCancel(): void {
    this.cancel.emit()
  }
}
