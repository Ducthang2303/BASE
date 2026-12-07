import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core'
import { FormsModule } from '@angular/forms'
import { NumberOnlyDirective } from '../../directive/number-only.directive'

type PageItem = number | 'ellipsis'

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule, NumberOnlyDirective],
  templateUrl: './app-pagination.component.html',
  styleUrl: './app-pagination.component.scss',
})
export class AppPaginationComponent {
  @Input() total = 0
  @Input() pageIndex = 1
  @Input() pageSize = 10
  @Input() pageSizeOptions: number[] = [10, 20, 50, 100]
  @Input() showTotal = true
  @Input() showJump = true

  @Output() pageIndexChange = new EventEmitter<number>()
  @Output() pageSizeChange = new EventEmitter<number>()

  readonly icons = {
    prev: '/icons/pagination/page-prev.svg',
    next: '/icons/pagination/page-next.svg',
    down: '/icons/pagination/arrow-down.svg',
    up: '/icons/pagination/arrow-up.svg',
  }

  isPageSizeOpen = false
  jumpPage = ''

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize))
  }

  get normalizedPage(): number {
    return Math.min(Math.max(this.pageIndex, 1), this.totalPages)
  }

  get pageItems(): PageItem[] {
    const total = this.totalPages
    const current = this.normalizedPage

    if (total <= 7) {
      return Array.from({ length: total }, (_, index) => index + 1)
    }

    if (current <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis', total]
    }

    if (current >= total - 3) {
      return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total]
    }

    return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
  }

  trackPageItem(index: number, item: PageItem): string {
    return `${item}-${index}`
  }

  togglePageSize(event: MouseEvent): void {
    event.stopPropagation()
    this.isPageSizeOpen = !this.isPageSizeOpen
  }

  selectPageSize(size: number): void {
    this.pageSizeChange.emit(size)
    this.pageIndexChange.emit(1)
    this.isPageSizeOpen = false
  }

  goToPage(page: number): void {
    const nextPage = Math.min(Math.max(page, 1), this.totalPages)
    if (nextPage === this.pageIndex) return
    this.pageIndexChange.emit(nextPage)
  }

  goToPreviousPage(): void {
    this.goToPage(this.normalizedPage - 1)
  }

  goToNextPage(): void {
    this.goToPage(this.normalizedPage + 1)
  }

  submitJumpPage(): void {
    const page = Number(this.jumpPage)
    if (!Number.isInteger(page)) return
    this.goToPage(page)
    this.jumpPage = ''
  }

  @HostListener('document:click')
  closeDropdown(): void {
    this.isPageSizeOpen = false
  }
}
