import {
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  inject,
} from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import {
  ActivatedRoute,
  Data,
  NavigationEnd,
  NavigationStart,
  Router,
} from '@angular/router'
import { asapScheduler, filter, observeOn, startWith } from 'rxjs'
import { LoaderService } from '@core/services/loader.service'

// Khớp $breakpoint-tablet — dưới ngưỡng này sidebar tự thu gọn
const SIDEBAR_AUTO_COLLAPSE_BREAKPOINT = 768

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  standalone: false,
})
export class LayoutComponent implements OnInit {
  private readonly loaderService = inject(LoaderService)
  private readonly router = inject(Router)
  private readonly route = inject(ActivatedRoute)
  private readonly destroyRef = inject(DestroyRef)

  isCollapsed = false
  // Phát sang tick sau: page gọi loader.show() ngay trong ngOnInit sẽ không gây lỗi NG0100
  readonly isLoading$ = this.loaderService.isLoading$.pipe(
    observeOn(asapScheduler)
  )

  // null = route không yêu cầu (giữ trạng thái người dùng chọn)
  private routeCollapsePreference: boolean | null = null
  private isNarrowViewport = false

  ngOnInit(): void {
    this.isNarrowViewport =
      window.innerWidth <= SIDEBAR_AUTO_COLLAPSE_BREAKPOINT

    // Lưới an toàn: chuyển trang thì reset overlay loading
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.loaderService.reset())

    // Route có thể ép thu gọn/mở sidebar qua data.collapseSidebar
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(null),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        const data = this.getDeepestRouteData()
        this.routeCollapsePreference =
          'collapseSidebar' in data ? Boolean(data['collapseSidebar']) : null
        this.updateCollapsedState()
      })
  }

  // Chỉ đánh giá lại khi vượt ngưỡng, để không đóng sidebar người dùng vừa mở tay
  @HostListener('window:resize')
  onWindowResize(): void {
    const isNarrow = window.innerWidth <= SIDEBAR_AUTO_COLLAPSE_BREAKPOINT
    if (isNarrow === this.isNarrowViewport) return
    this.isNarrowViewport = isNarrow
    this.updateCollapsedState()
  }

  private updateCollapsedState(): void {
    if (this.isNarrowViewport) {
      this.isCollapsed = true
      return
    }
    if (this.routeCollapsePreference !== null) {
      this.isCollapsed = this.routeCollapsePreference
    }
  }

  private getDeepestRouteData(): Data {
    let child = this.route.firstChild
    while (child?.firstChild) {
      child = child.firstChild
    }
    return child?.snapshot.data ?? {}
  }
}
