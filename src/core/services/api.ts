/**
 * Service gọi API dùng chung (tương đương GenericEndpointService bên quân huấn).
 * Mọi màn hình gọi API qua đây, path lấy từ API trong core/constants/api-endpoints.ts:
 *   api.getList<PagingDto<T>>(API.X.DANH_SACH, { page, size })
 * Kết quả có kiểu BaseResponse<T>.
 */

import type { BaseResponse } from '@/core/types/api'
import { request } from '@/core/services/http-client'

type Params = Record<string, unknown>

export const api = {
  getList: <T>(url: string, params?: Params) =>
    request<BaseResponse<T>>({ url, method: 'GET', params }),

  getDetail: <T>(url: string, params?: Params) =>
    request<BaseResponse<T>>({ url, method: 'GET', params }),

  saveOrUpdate: <T>(url: string, body: unknown, params?: Params) =>
    request<BaseResponse<T>>({ url, method: 'POST', body, params }),

  delete: <T>(url: string, body?: unknown) =>
    request<BaseResponse<T>>({ url, method: 'DELETE', body }),
}
