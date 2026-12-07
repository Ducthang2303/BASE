import { Injectable, inject } from '@angular/core'
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router'
import { AuthService } from '@core/services/auth.service'
import { AuthRedirectService } from '@core/services/auth-redirect.service'

// Chưa đăng nhập → /login; thiếu quyền trong data.permissions → /forbidden
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  private readonly authService = inject(AuthService)
  private readonly authRedirect = inject(AuthRedirectService)
  private readonly router = inject(Router)

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    if (!this.authService.isLoggedIn()) {
      this.authRedirect.setRedirectUrl(state.url)
      return this.router.createUrlTree(['/login'])
    }
    const required = (route.data['permissions'] as string[] | undefined) ?? []
    return (
      this.authService.hasPermission(...required) ||
      this.router.createUrlTree(['/forbidden'])
    )
  }

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    return this.canActivate(route, state)
  }
}
