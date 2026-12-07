import { Component, inject } from '@angular/core'
import { SharedModule } from '@/app/shared/shared.module'
import { BaseComponent } from '@/app/shared/common/base.component'
import { AuthRedirectService } from '@core/services/auth-redirect.service'
import { APP_NAME } from '@core/utils/constants/constants'

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent extends BaseComponent {
  private readonly authRedirect = inject(AuthRedirectService)

  readonly appName = APP_NAME
  readonly logoPath = '/logo.svg'
  username = ''
  password = ''
  isLoading = false

  login(): void {
    if (!this.username.trim() || !this.password.trim()) {
      this.showWarning('Vui lòng nhập tài khoản và mật khẩu')
      return
    }
    this.isLoading = true
    this.authService
      .login({ username: this.username.trim(), password: this.password })
      .subscribe({
        next: (res) => {
          if (!res.succeeded || !res.data?.token) {
            this.isLoading = false
            this.showResponseError(res, 'Đăng nhập thất bại')
            return
          }
          this.authService.saveToken(res.data.token)
          this.authService.loadUserContext().subscribe({
            next: () => {
              this.isLoading = false
              this.showSuccess('Đăng nhập thành công')
              this.authRedirect.redirectAfterLogin()
            },
            error: () => {
              this.isLoading = false
              this.showError('Không thể lấy thông tin người dùng')
            },
          })
        },
        error: () => {
          this.isLoading = false
          this.showError('Không thể kết nối máy chủ')
        },
      })
  }
}
