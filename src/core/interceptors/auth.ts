/**
 * Interceptor xác thực cho mọi request API:
 * - Gắn header Authorization: Bearer <token> nếu có token.
 * - API trả 401 (token sai/hết hạn) → authService.logout() đưa người dùng về trang đăng nhập.
 * Chỉ có tác dụng phía client (token đọc từ document.cookie).
 */

import type { HttpInterceptorFn } from '@/core/services/http-client'
import { authService } from '@/core/services/auth'

export const authInterceptor: HttpInterceptorFn = async (req, next) => {
  const token = authService.getToken()
  if (token) req.headers.set('Authorization', `Bearer ${token}`)

  const res = await next(req)
  if (res.status === 401) authService.logout()
  return res
}
