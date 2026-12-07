/**
 * Interceptor chuẩn hoá response dạng BaseResponse từ backend:
 * nếu thiếu `message` thì điền từ `errors` (nối bằng dấu phẩy) hoặc "Thành công" khi succeeded.
 * Nhờ vậy UI luôn có message để hiện thông báo.
 */

import type { BaseResponse } from '@/core/types/api'
import type { HttpInterceptorFn } from '@/core/services/http-client'

/** BaseResponse thiếu `message` thì điền từ `errors` hoặc "Thành công". */
export const responseNormalizeInterceptor: HttpInterceptorFn = async (req, next) => {
  const res = await next(req)
  const body = res.body as Partial<BaseResponse> | null
  if (!body || typeof body !== 'object' || !('succeeded' in body) || body.message != null) return res

  const message = body.errors ? [body.errors].flat().join(', ') : body.succeeded ? 'Thành công' : ''
  return { ...res, body: { ...body, message } }
}
