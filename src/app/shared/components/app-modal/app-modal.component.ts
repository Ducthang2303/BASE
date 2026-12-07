import { CommonModule } from '@angular/common'
import {
  Component,
  ContentChild,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core'
import { NzModalModule } from 'ng-zorro-antd/modal'
import { AppButtonComponent } from '../app-button/app-button.component'

export type AppModalHeaderVariant = 'light' | 'dark'

@Component({
  selector: 'app-modal',
  templateUrl: './app-modal.component.html',
  styleUrl: './app-modal.component.scss',
  standalone: true,
  imports: [CommonModule, NzModalModule, AppButtonComponent],
  encapsulation: ViewEncapsulation.None,
})
export class AppModalComponent {
  @Input() isVisible = false
  @Input() title = ''
  @Input() subtitle = ''
  @Input() icon = ''
  @Input() headerVariant: AppModalHeaderVariant = 'light'
  @Input() cancelText = 'Hủy bỏ'
  @Input() draftText = 'Lưu nháp'
  @Input() submitText = 'Xác nhận'
  @Input() isLoading = false
  @Input() width: string | number = 960
  @Input() closable = false
  @Input() maskClosable = false
  @Input() centered = true
  @Input() modalClassName = 'app-form-modal'
  @Input() bodyClass = ''
  @Input() footerClass = ''
  @Input() showHeader = true
  @Input() showFooter = true
  @Input() showCancelButton = true
  @Input() showDraftButton = true
  @Input() showSubmitButton = true
  @Input() closeOnCancel = false

  @Output() isVisibleChange = new EventEmitter<boolean>()
  @Output() cancel = new EventEmitter<void>()
  @Output() saveDraft = new EventEmitter<void>()
  @Output() submitModal = new EventEmitter<void>()

  @ContentChild('modalBody') modalBodyTemplate?: TemplateRef<unknown>
  @ContentChild('modalFooter') modalFooterTemplate?: TemplateRef<unknown>

  readonly icons = {
    close: '/icons/modal/close-square.svg',
  }

  onCancel(): void {
    if (this.closeOnCancel) {
      this.isVisible = false
      this.isVisibleChange.emit(false)
    }

    this.cancel.emit()
  }

  onSaveDraft(): void {
    this.saveDraft.emit()
  }
  onSubmit(): void {
    this.submitModal.emit()
  }
}
