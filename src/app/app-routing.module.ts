import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { AuthGuard } from '@core/guard/auth.guard'
import { CustomAuthGuard } from '@core/guard/custom-auth.guard'
import { LayoutComponent } from './layouts/layout/layout.component'

const routes: Routes = [
  {
    path: 'login',
    canActivate: [CustomAuthGuard],
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
    data: { title: 'Đăng nhập' },
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: '',
        loadChildren: () =>
          import('./pages/components.route').then((m) => m.COMPONENT_ROUTES),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      ),
    data: { title: 'Không tìm thấy trang' },
  },
]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
