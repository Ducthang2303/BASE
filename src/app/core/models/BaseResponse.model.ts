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
