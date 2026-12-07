import { Injectable, inject } from '@angular/core'
import { CanActivate, Router, UrlTree } from '@angular/router'
import { AuthService } from '@core/services/auth.service'

// Đã đăng nhập thì không vào lại trang /login
@Injectable({ providedIn: 'root' })
export class CustomAuthGuard implements CanActivate {
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)

  canActivate(): boolean | UrlTree {
    return !this.authService.isLoggedIn() || this.router.createUrlTree(['/'])
  }
}
