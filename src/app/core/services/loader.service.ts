import { Injectable } from '@angular/core'
import { BehaviorSubject } from 'rxjs'

// Overlay loading toàn màn hình — chỉ bật khi gọi show()/hide() tường minh
@Injectable({ providedIn: 'root' })
export class LoaderService {
  private loadingCount = 0
  private readonly loadingSubject = new BehaviorSubject<boolean>(false)
  readonly isLoading$ = this.loadingSubject.asObservable()

  show(): void {
    this.loadingCount++
    this.loadingSubject.next(true)
  }

  hide(): void {
    this.loadingCount = Math.max(0, this.loadingCount - 1)
    if (this.loadingCount === 0) this.loadingSubject.next(false)
  }

  // Lưới an toàn: layout gọi khi bắt đầu điều hướng để overlay không kẹt nếu show()/hide() bị lệch
  reset(): void {
    this.loadingCount = 0
    this.loadingSubject.next(false)
  }
}
