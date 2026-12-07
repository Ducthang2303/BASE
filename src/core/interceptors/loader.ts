/**
 * Interceptor loading: tăng bộ đếm loaderService khi request bắt đầu, giảm khi xong (kể cả lỗi).
 * GlobalLoader hiện overlay khi bộ đếm > 0. Request không muốn hiện overlay: truyền skipLoader: true.
 * Phía server bỏ qua (không có UI).
 */

import type { HttpInterceptorFn } from '@/core/services/http-client'
import { loaderService } from '@/core/services/loader'

export const loaderInterceptor: HttpInterceptorFn = async (req, next) => {
  // Phía server không có overlay.
  if (typeof window === 'undefined' || req.skipLoader) return next(req)

  loaderService.show()
  try {
    return await next(req)
  } finally {
    loaderService.hide()
  }
}
