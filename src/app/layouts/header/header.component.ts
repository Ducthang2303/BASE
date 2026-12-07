import { Component, EventEmitter, Output, inject } from '@angular/core'
import { AuthService } from '@core/services/auth.service'
import { APP_NAME } from '@core/utils/constants/constants'

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: false,
})
export class HeaderComponent {
  private readonly authService = inject(AuthService)

  @Output() toggleSidebar = new EventEmitter<void>()

  readonly appName = APP_NAME
  readonly logoPath = '/logo.svg'
  readonly userIcon = '/icons/iconsax/users/user-linear.svg'
  readonly hoTen = this.authService.getUser()?.hoTen ?? ''

  logout(): void {
    this.authService.logout()
  }
}
