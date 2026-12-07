// Dữ liệu mẫu dùng khi environment.useMock = true (chưa có backend thật)
import { BaseResponse } from '@core/models/BaseResponse.model'
import { NguoiDungInfo } from '@core/models/auth.model'
import { P } from '@core/constants/permissions.constants'
import { ADMIN_ROLE } from '@core/utils/constants/constants'

export const MOCK_ACCOUNT = { username: 'admin', password: 'admin@123' }

export const MOCK_USER: NguoiDungInfo = {
  id: 1,
  hoTen: 'Quản trị viên',
  tenDangNhap: MOCK_ACCOUNT.username,
  vaiTro: ADMIN_ROLE,
}

export const MOCK_PERMISSIONS: string[] = Object.values(P)

// JWT giả (không ký) — chỉ để AuthService đọc được exp
export function createMockJwt(hours = 8): string {
  const encode = (obj: object): string =>
    btoa(JSON.stringify(obj))
      .replace(/=+$/, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  const exp = Math.floor(Date.now() / 1000) + hours * 3600
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode({ sub: MOCK_USER.tenDangNhap, exp })}.mock`
}

export function mockOk<T>(data: T): BaseResponse<T> {
  return { succeeded: true, message: 'Thành công', data }
}

export function mockFail<T>(error: string, data: T): BaseResponse<T> {
  return { succeeded: false, message: error, errors: [error], data }
}
