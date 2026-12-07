/**
 * Kiểu dữ liệu chung của response backend (giống BaseResponse.model bên quân huấn):
 * - BaseResponse<T>: { succeeded, message, data, errors, ... } mọi API trả về.
 * - PagingDto<T> / PagingModel: dữ liệu danh sách có phân trang.
 */

export interface PagingModel {
  page?: number
  size?: number
  count?: number
  orderBy?: string
  countable?: boolean
  hasNextPage?: boolean
}

export interface PagingDto<T> {
  items: T[]
  meta: PagingModel
}

export interface BaseResponse<T = unknown> {
  succeeded: boolean
  message?: string
  data: T
  errors?: string[] | string
  traceId?: string
  statusCode?: number
}
