import { Injectable, inject } from '@angular/core'
import { Router } from '@angular/router'
import { Observable, delay, forkJoin, map, of, tap } from 'rxjs'
import { environment } from '@environment/environment'
import { API_ENDPOINTS } from '@core/constants/api-endpoints.constants'
import { BaseResponse } from '@core/models/BaseResponse.model'
import {
  LoginRequest,
  LoginResult,
  NguoiDungInfo,
} from '@core/models/auth.model'
import {
  ADMIN_ROLE,
  TOKEN_KEY,
  USER_KEY,
  USER_PERMISSION,
} from '@core/utils/constants/constants'
import {
  MOCK_ACCOUNT,
  MOCK_PERMISSIONS,
  MOCK_USER,
  createMockJwt,
  mockFail,
  mockOk,
} from '@core/utils/mock/mock-data'
import { GenericEndpointService } from './generic.service'
import { isTokenExpired } from './jwt-helper'

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router)
  private readonly api = inject(GenericEndpointService)

  isLoggedIn(): boolean {
    const token = this.getToken()
    return !!token && !isTokenExpired(token)
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  }

  saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
  }

  getUser(): NguoiDungInfo | null {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as NguoiDungInfo
    } catch {
      return null
    }
  }

  getRoles(): string[] {
    const role = this.getUser()?.vaiTro
    return role ? [role] : []
  }

  // So khớp role không phân biệt hoa thường
  hasRole(...required: string[]): boolean {
    const roles = this.getRoles().map((r) => r.toLowerCase())
    return required.some((r) => roles.includes(r.toLowerCase()))
  }

  isAdmin(): boolean {
    return this.hasRole(ADMIN_ROLE)
  }

  getPermissions(): string[] {
    try {
      return JSON.parse(
        localStorage.getItem(USER_PERMISSION) || '[]'
      ) as string[]
    } catch {
      return []
    }
  }

  // Admin có mọi quyền; còn lại cần có ít nhất một mã trong danh sách
  hasPermission(...required: string[]): boolean {
    if (required.length === 0 || this.isAdmin()) return true
    const owned = this.getPermissions()
    return required.some((p) => owned.includes(p))
  }

  login(body: LoginRequest): Observable<BaseResponse<LoginResult | null>> {
    if (environment.useMock) {
      const ok =
        body.username === MOCK_ACCOUNT.username &&
        body.password === MOCK_ACCOUNT.password
      return of(
        ok
          ? mockOk<LoginResult | null>({ token: createMockJwt() })
          : mockFail('Sai tài khoản hoặc mật khẩu', null)
      ).pipe(delay(300))
    }
    return this.api.saveOrUpdate<LoginResult | null>(
      API_ENDPOINTS.AUTH.LOGIN,
      body
    )
  }

  // Lấy thông tin người dùng + quyền sau khi có token, lưu vào localStorage
  loadUserContext(): Observable<void> {
    const user$ = environment.useMock
      ? of(mockOk(MOCK_USER))
      : this.api.getDetail<NguoiDungInfo>(
          API_ENDPOINTS.AUTH.THONG_TIN_NGUOI_DUNG
        )
    const permissions$ = environment.useMock
      ? of(mockOk(MOCK_PERMISSIONS))
      : this.api.getList<string[]>(API_ENDPOINTS.AUTH.QUYEN_NGUOI_DUNG)
    return forkJoin([user$, permissions$]).pipe(
      tap(([user, permissions]) => {
        localStorage.setItem(USER_KEY, JSON.stringify(user.data))
        localStorage.setItem(
          USER_PERMISSION,
          JSON.stringify(permissions.data ?? [])
        )
      }),
      map(() => undefined)
    )
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(USER_PERMISSION)
    this.router.navigate(['/login'])
  }
}
