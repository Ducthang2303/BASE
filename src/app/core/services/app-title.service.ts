import { Injectable, inject } from '@angular/core'
import { Title } from '@angular/platform-browser'
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router'
import { filter } from 'rxjs'
import { APP_NAME } from '@core/utils/constants/constants'

@Injectable({ providedIn: 'root' })
export class AppTitleService {
  private readonly title = inject(Title)
  private readonly router = inject(Router)

  setTitle(pageTitle: string): void {
    this.title.setTitle(pageTitle ? `${pageTitle} | ${APP_NAME}` : APP_NAME)
  }

  // Tự đặt tiêu đề tab theo data.title của route sâu nhất
  watchRouteTitle(): void {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        this.setTitle(this.getRouteTitle(this.router.routerState.snapshot.root))
      })
  }

  getRouteTitle(snapshot: ActivatedRouteSnapshot): string {
    let current: ActivatedRouteSnapshot | null = snapshot
    let title = ''
    while (current) {
      title = (current.data['title'] as string | undefined) ?? title
      current = current.firstChild
    }
    return title
  }
}
