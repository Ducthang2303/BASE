import { ErrorHandler, LOCALE_ID, NgModule, isDevMode } from '@angular/core'
import { registerLocaleData } from '@angular/common'
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http'
import angularLocaleVi from '@angular/common/locales/vi'
import { BrowserModule } from '@angular/platform-browser'
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { UrlSerializer } from '@angular/router'
import { StoreModule } from '@ngrx/store'
import { EffectsModule } from '@ngrx/effects'
import { StoreDevtoolsModule } from '@ngrx/store-devtools'
import { ToastrModule } from 'ngx-toastr'
import { CookieService } from 'ngx-cookie-service'
import {
  NZ_DATE_CONFIG,
  NZ_DATE_LOCALE,
  NZ_I18N,
  vi_VN,
} from 'ng-zorro-antd/i18n'
import { NzIconModule } from 'ng-zorro-antd/icon'
import { NzLayoutModule } from 'ng-zorro-antd/layout'
import { LogoutOutline, MenuOutline } from '@ant-design/icons-angular/icons'
import { vi as dateFnsLocaleVi } from 'date-fns/locale'

import { AuthInterceptor } from '@core/guard/auth.interceptor'
import { ResponseNormalizeInterceptor } from '@core/utils/interceptors/response-normalize.interceptor'
import { LowercaseUrlSerializer } from '@core/services/lowercase-url-serializer.service'
import { AppComponent } from './app.component'
import { AppRoutingModule } from './app-routing.module'
import { AppErrorHandler } from './app-error.handler'
import { LayoutComponent } from './layouts/layout/layout.component'
import { HeaderComponent } from './layouts/header/header.component'
import { SidebarComponent } from './layouts/sidebar/sidebar.component'
import { SharedModule } from './shared/shared.module'

// Chỉ đăng ký icon ant-design thực sự dùng (icon nội bộ của ng-zorro đã được thư viện tự đăng ký)
const icons = [MenuOutline, LogoutOutline]

const appViVN = {
  ...vi_VN,
  DatePicker: {
    ...vi_VN.DatePicker,
    lang: { ...vi_VN.DatePicker.lang, monthFormat: 'MMMM' },
  },
}

registerLocaleData(angularLocaleVi)

// Nơi DUY NHẤT khai báo providers của ứng dụng
@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
    HeaderComponent,
    SidebarComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    SharedModule,
    NzLayoutModule,
    NzIconModule.forRoot(icons),
    ToastrModule.forRoot({
      closeButton: true,
      positionClass: 'toast-top-right',
      timeOut: 3000,
      extendedTimeOut: 1000,
      preventDuplicates: true,
    }),
    StoreModule.forRoot({}),
    EffectsModule.forRoot([]),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: !isDevMode() }),
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    // Thứ tự chạy request: ResponseNormalize → Auth
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ResponseNormalizeInterceptor,
      multi: true,
    },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    CookieService,
    { provide: UrlSerializer, useClass: LowercaseUrlSerializer },
    { provide: LOCALE_ID, useValue: 'vi' },
    { provide: NZ_I18N, useValue: appViVN },
    { provide: NZ_DATE_LOCALE, useValue: dateFnsLocaleVi },
    { provide: NZ_DATE_CONFIG, useValue: { firstDayOfWeek: 1 } },
    { provide: ErrorHandler, useClass: AppErrorHandler },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
