import { inject } from '@angular/core'
import { ToastrService } from 'ngx-toastr'
import { AuthService } from '@core/services/auth.service'
import { BaseResponse } from '@core/models/BaseResponse.model'

// Mọi page component kế thừa BaseComponent
export class BaseComponent {
  protected readonly toastr = inject(ToastrService)
  protected readonly authService = inject(AuthService)

  titleCreate = 'Thêm mới'
  titleUpdate = 'Chỉnh sửa'

  errorMessages: Record<string, string> = {}

  hasPermission(permission: string): boolean {
    return this.authService.hasPermission(permission)
  }

  resetObjectProperties(obj: Record<string, unknown>): void {
    Object.keys(obj).forEach((key) => {
      obj[key] = Array.isArray(obj[key]) ? [] : null
    })
  }

  mapErrors(errors: { propertyName: string; errorMessage: string }[]): void {
    this.errorMessages = {}
    errors.forEach((e) => (this.errorMessages[e.propertyName] = e.errorMessage))
  }

  // Toast lỗi khi succeeded === false — lấy từ errors, không dựa vào statusCode
  showResponseError(
    res: BaseResponse<unknown>,
    fallback = 'Có lỗi xảy ra'
  ): void {
    const errors = Array.isArray(res.errors)
      ? res.errors.join(', ')
      : res.errors
    this.showError(errors || res.message || fallback)
  }

  showSuccess(message: string, title = ''): void {
    this.toastr.success(message, title)
  }

  showError(message: string, title = ''): void {
    this.toastr.error(message, title)
  }

  showWarning(message: string, title = ''): void {
    this.toastr.warning(message, title)
  }

  showInfo(message: string, title = ''): void {
    this.toastr.info(message, title)
  }
}
