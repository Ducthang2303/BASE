/**
 * Service gọi API dùng chung cho màn hình (tên hàm giống GenericEndpointService bên quân huấn),
 * chạy trên axiosClient nên có sẵn token, loading và xử lý lỗi.
 *   const res = await api.getList<PagingDto<DonVi>>(API.DANH_MUC.DON_VI.DANH_SACH, { page: 1, size: 20 })
 * - Trả thẳng body BaseResponse<T>.
 * - Lỗi: ném ApiError { message, status, errors }, bắt bằng try/catch và hiện error.message.
 */

import type { AxiosRequestConfig } from 'axios'
import { axiosClient } from '@/core/services/axios-client'

type Params = Record<string, unknown>

export const api = {
  getList: <T>(url: string, params?: Params, config?: AxiosRequestConfig) =>
    axiosClient.get<T>(url, { ...config, params }),

  getDetail: <T>(url: string, params?: Params, config?: AxiosRequestConfig) =>
    axiosClient.get<T>(url, { ...config, params }),

  saveOrUpdate: <T>(url: string, body: unknown, params?: Params, config?: AxiosRequestConfig) =>
    axiosClient.post<T>(url, body, { ...config, params }),

  delete: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    axiosClient.delete<T>(url, { ...config, data: body }),
}
