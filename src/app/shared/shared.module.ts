import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { NzButtonModule } from 'ng-zorro-antd/button'
import { NzInputModule } from 'ng-zorro-antd/input'
import { NzTableModule } from 'ng-zorro-antd/table'
import { NzModalModule } from 'ng-zorro-antd/modal'
import { NzFormModule } from 'ng-zorro-antd/form'
import { NzIconModule } from 'ng-zorro-antd/icon'
import { NzMessageModule } from 'ng-zorro-antd/message'
import { NzInputNumberModule } from 'ng-zorro-antd/input-number'
import { NzGridModule } from 'ng-zorro-antd/grid'
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox'
import { NzDropDownModule } from 'ng-zorro-antd/dropdown'
import { NzMenuModule } from 'ng-zorro-antd/menu'
import { NzDividerModule } from 'ng-zorro-antd/divider'
import { NzSelectModule } from 'ng-zorro-antd/select'
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker'
import { NzSpinModule } from 'ng-zorro-antd/spin'
import { NzToolTipModule } from 'ng-zorro-antd/tooltip'
import { NzTagModule } from 'ng-zorro-antd/tag'
import { NzBadgeModule } from 'ng-zorro-antd/badge'

import { AppButtonComponent } from './components/app-button/app-button.component'
import { AppInputComponent } from './components/app-input/app-input.component'
import { AppTextareaComponent } from './components/app-textarea/app-textarea.component'
import { AppSelectComponent } from './components/app-select/app-select.component'
import { AppSearchComponent } from './components/app-search/app-search.component'
import { AppInputDateComponent } from './components/app-input-date/app-input-date.component'
import { AppModalComponent } from './components/app-modal/app-modal.component'
import { AppPaginationComponent } from './components/app-pagination/app-pagination.component'
import { ModalConfirmComponent } from './components/modal-confirm/modal-confirm.component'
import { AppTreeSelectComponent } from './components/app-tree-select/app-tree-select.component'

import { TrimDirective } from './directive/trim.directive'
import { NumberOnlyDirective } from './directive/number-only.directive'
import { DateFormatDirective } from './directive/date-format.directive'
import { DateRangeFormatDirective } from './directive/date-range-format.directive'

const NZ_MODULES = [
  NzButtonModule,
  NzInputModule,
  NzTableModule,
  NzModalModule,
  NzFormModule,
  NzIconModule,
  NzMessageModule,
  NzInputNumberModule,
  NzGridModule,
  NzCheckboxModule,
  NzDropDownModule,
  NzMenuModule,
  NzDividerModule,
  NzSelectModule,
  NzDatePickerModule,
  NzSpinModule,
  NzToolTipModule,
  NzTagModule,
  NzBadgeModule,
]

// Component standalone — import rồi export lại qua SharedModule
const SHARED_COMPONENTS = [
  AppButtonComponent,
  AppInputComponent,
  AppTextareaComponent,
  AppSelectComponent,
  AppSearchComponent,
  AppInputDateComponent,
  AppModalComponent,
  AppPaginationComponent,
  ModalConfirmComponent,
]

const DIRECTIVES = [
  TrimDirective,
  NumberOnlyDirective,
  DateFormatDirective,
  DateRangeFormatDirective,
]

@NgModule({
  declarations: [AppTreeSelectComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ...NZ_MODULES,
    ...SHARED_COMPONENTS,
    ...DIRECTIVES,
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ...NZ_MODULES,
    ...SHARED_COMPONENTS,
    ...DIRECTIVES,
    AppTreeSelectComponent,
  ],
})
export class SharedModule {}
