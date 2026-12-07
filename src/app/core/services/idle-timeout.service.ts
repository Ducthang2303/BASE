import { Injectable, NgZone, inject } from '@angular/core'
import { BehaviorSubject } from 'rxjs'
import { AuthService } from './auth.service'

const ACTIVITY_EVENTS = [
  'mousemove',
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
  'click',
] as const
const IDLE_TIMEOUT_MS = 30 * 60 * 1000 // Tự động đăng xuất sau 30 phút không thao tác
const WARNING_BEFORE_MS = 60 * 1000 // Hiện cảnh báo đếm ngược 60s trước khi đăng xuất

// Theo dõi thao tác người dùng toàn cục, tự đăng xuất khi hết phiên do không hoạt động
@Injectable({ providedIn: 'root' })
export class IdleTimeoutService {
  readonly showWarning$ = new BehaviorSubject(false)
  readonly countdownSeconds$ = new BehaviorSubject(WARNING_BEFORE_MS / 1000)

  private idleTimer?: ReturnType<typeof setTimeout>
  private countdownInterval?: ReturnType<typeof setInterval>
  private started = false

  private readonly auth = inject(AuthService)
  private readonly zone = inject(NgZone)

  // Gắn listener thao tác (ngoài Angular zone để không kích hoạt change detection liên tục) và bắt đầu đếm giờ idle
  start(): void {
    if (this.started) return
    this.started = true
    this.zone.runOutsideAngular(() => {
      ACTIVITY_EVENTS.forEach((evt) =>
        document.addEventListener(evt, this.onActivity, { passive: true })
      )
    })
    this.resetTimer()
  }

  stop(): void {
    this.started = false
    ACTIVITY_EVENTS.forEach((evt) =>
      document.removeEventListener(evt, this.onActivity)
    )
    this.clearTimers()
    this.showWarning$.next(false)
  }

  // Người dùng bấm "Tiếp tục làm việc" trên modal cảnh báo: hủy đếm ngược, bắt đầu lại chu kỳ idle
  continueSession(): void {
    this.clearTimers()
    this.showWarning$.next(false)
    this.resetTimer()
  }

  // Người dùng bấm "Đăng xuất" trên modal cảnh báo, hoặc đếm ngược về 0
  logoutNow(): void {
    this.clearTimers()
    this.showWarning$.next(false)
    this.auth.logout()
  }

  private onActivity = (): void => {
    if (!this.auth.isLoggedIn()) return
    if (this.showWarning$.value) return // đang hiện cảnh báo thì chờ người dùng xác nhận, không tự reset
    this.resetTimer()
  }

  private resetTimer(): void {
    clearTimeout(this.idleTimer)
    this.idleTimer = setTimeout(
      () => this.onIdleReached(),
      IDLE_TIMEOUT_MS - WARNING_BEFORE_MS
    )
  }

  // Hết thời gian idle cho phép: hiện modal cảnh báo kèm đếm ngược, hết giờ thì tự đăng xuất
  private onIdleReached(): void {
    if (!this.auth.isLoggedIn()) return
    this.zone.run(() => {
      let remaining = WARNING_BEFORE_MS / 1000
      this.countdownSeconds$.next(remaining)
      this.showWarning$.next(true)
      this.countdownInterval = setInterval(() => {
        remaining -= 1
        this.countdownSeconds$.next(remaining)
        if (remaining <= 0) this.logoutNow()
      }, 1000)
    })
  }

  private clearTimers(): void {
    clearTimeout(this.idleTimer)
    clearInterval(this.countdownInterval)
  }
}
