import { Component, EventEmitter, Input, Output } from '@angular/core'
import { CommonModule } from '@angular/common'
import { AppButtonComponent } from '../app-button/app-button.component'

@Component({
  selector: 'app-search',
  templateUrl: './app-search.component.html',
  styleUrl: './app-search.component.scss',
  standalone: true,
  // 2026-12-01: thêm AppButtonComponent cho nút x xóa từ khóa
  imports: [CommonModule, AppButtonComponent],
})
export class AppSearchComponent {
  @Input() placeholder = 'Tìm kiếm...'
  @Input() value = ''
  @Output() search = new EventEmitter<string>()
  @Output() valueChange = new EventEmitter<string>()

  onSearch(): void {
    this.search.emit(this.value)
  }

  onInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value
    this.valueChange.emit(this.value)
  }

  // 2026-12-01: xóa từ khóa bằng nút x — emit cả valueChange (filter client) lẫn search (màn gọi lại API)
  onClear(): void {
    this.value = ''
    this.valueChange.emit('')
    this.search.emit('')
  }
}
