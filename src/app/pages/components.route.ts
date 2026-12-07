import { Routes } from '@angular/router'
import { AuthGuard } from '@core/guard/auth.guard'
import { P } from '@core/constants/permissions.constants'

// Route con của LayoutComponent — lazy-load từng page, luôn có AuthGuard + data.title
export const COMPONENT_ROUTES: Routes = [
  {
    path: 'home',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./home/home.component').then((m) => m.HomeComponent),
    data: { title: 'Trang chủ' },
  },
  {
    path: 'quan-tri-he-thong/ql-nguoi-dung',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./quan-tri-he-thong/ql-nguoi-dung/ql-nguoi-dung.component').then(
        (m) => m.QlNguoiDungComponent
      ),
    data: { title: 'Quản lý người dùng', permissions: [P.QT_NGUOIDUNG_XEMDS] },
  },
  {
    path: 'forbidden',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./forbidden/forbidden.component').then(
        (m) => m.ForbiddenComponent
      ),
    data: { title: 'Không có quyền truy cập' },
  },
]
