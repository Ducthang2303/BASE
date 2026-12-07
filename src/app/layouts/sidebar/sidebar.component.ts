import { Component, Input, inject } from '@angular/core'
import { AuthService } from '@core/services/auth.service'
import { MENU_ITEMS, MenuItem } from './menu.config'

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: false,
})
export class SidebarComponent {
  private readonly authService = inject(AuthService)

  @Input() collapsed = false

  // Lọc theo quyền một lần khi khởi tạo (quyền chỉ đổi khi đăng nhập lại)
  readonly menuItems = this.filterByPermission(MENU_ITEMS)

  private filterByPermission(items: MenuItem[]): MenuItem[] {
    return items
      .filter((item) =>
        this.authService.hasPermission(...(item.permissions ?? []))
      )
      .map((item) =>
        item.children
          ? { ...item, children: this.filterByPermission(item.children) }
          : item
      )
      .filter((item) => !item.children || item.children.length > 0)
  }
}
