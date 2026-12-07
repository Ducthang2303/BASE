import { Component, OnInit, inject } from '@angular/core'
import { AppTitleService } from '@core/services/app-title.service'
import { IdleTimeoutService } from '@core/services/idle-timeout.service'

@Component({
  selector: 'app-root',
  template: `
    <router-outlet></router-outlet>
    <app-modal-confirm
      *ngIf="idleSvc.showWarning$ | async"
      [isVisible]="true"
      title="Phiên làm việc sắp hết hạn"
      icon="/icons/iconsax/essetional/warning2-outline.svg"
      messagePrefix="Bạn không thao tác trong một thời gian. Phiên làm việc sẽ tự động đăng xuất sau "
      [highlightText]="(idleSvc.countdownSeconds$ | async) + ' giây'"
      messageSuffix='. Bấm "Tiếp tục làm việc" để duy trì đăng nhập.'
      confirmText="Tiếp tục làm việc"
      cancelText="Đăng xuất"
      (confirm)="idleSvc.continueSession()"
      (cancel)="idleSvc.logoutNow()"
    >
    </app-modal-confirm>
  `,
  standalone: false,
})
export class AppComponent implements OnInit {
  readonly idleSvc = inject(IdleTimeoutService)
  private readonly appTitle = inject(AppTitleService)

  ngOnInit(): void {
    this.idleSvc.start()
    this.appTitle.watchRouteTitle()
  }
}
