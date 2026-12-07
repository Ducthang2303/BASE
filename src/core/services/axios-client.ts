/**
 * HTTP client của app, làm theo api/axiosClient.ts bên NKT portal-ui:
 * class AxiosClient bọc một instance axios, singleton `axiosClient`.
 *
 * - baseURL lấy từ env (NEXT_PUBLIC_API_BASE_URL): khi gọi chỉ truyền path trong API (core/constants/api-endpoints.ts).
 * - Interceptor khai báo tập trung trong setupInterceptors():
 *   + Request:  gắn Bearer token, bật overlay loading.
 *   + Response: tắt loading, điền `message` cho BaseResponse thiếu message.
 *   + Lỗi:      tắt loading, handleError() đổi AxiosError thành ApiError { message, status, errors };
 *               401 (có gửi token) → báo hết phiên + logout; 403 → báo không có quyền.
 * - get/post/put/patch/delete trả thẳng body (BaseResponse<T>), không phải AxiosResponse.
 * - Màn hình thường dùng `api` (core/services/api.ts); cần option riêng thì gọi axiosClient.get(url, config)
 *   hoặc axiosClient.getInstance() (vd tải Blob: getInstance().get(url, { responseType: 'blob' })).
 *
 * Khác NKT: không đọc localStorage lúc khởi tạo (module này cũng chạy phía server khi SSR, nơi không có
 * localStorage); không có SSO và đếm phiên làm việc (chưa có yêu cầu).
 */

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { env } from '@/config/env'
import { ERROR_MESSAGES, HTTP_STATUS, REQUEST_TIMEOUT } from '@/core/constants/http'
import type { BaseResponse } from '@/core/types/api'
import { authService } from '@/core/services/auth'
import { loaderService } from '@/core/services/loader'
import { notify } from '@/core/services/notify'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Không bật overlay loading cho request này (request chạy ngầm, polling...). */
    skipLoader?: boolean
    /** Không tự hiện toast khi lỗi (màn hình tự xử lý thông báo). */
    skipErrorToast?: boolean
  }
}

/** Lỗi mà mọi hàm gọi API ném ra (bắt bằng try/catch ở màn hình, hiện error.message). */
export interface ApiError {
  message: string
  status?: number
  errors?: string[]
}

class AxiosClient {
  private instance: AxiosInstance
  /** Request nào đã bật loading, để chỉ tắt đúng những request đó (tránh bộ đếm lệch). */
  private loading = new WeakSet<InternalAxiosRequestConfig>()

  constructor() {
    this.instance = axios.create({
      baseURL: env.apiBaseUrl,
      timeout: REQUEST_TIMEOUT,
      headers: { Accept: 'application/json' },
      // Backend ASP.NET Core đọc mảng dạng lặp key (key=v1&key=v2), không phải key[]=v1 như mặc định của axios.
      // Bỏ luôn giá trị rỗng: form lọc để trống không gửi "TuKhoa=".
      paramsSerializer: (params) => {
        const parts: string[] = []
        for (const [key, value] of Object.entries(params ?? {})) {
          if (value === undefined || value === null || value === '') continue
          for (const v of Array.isArray(value) ? value : [value]) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`)
          }
        }
        return parts.join('&')
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors(): void {
    // Request Interceptor
    this.instance.interceptors.request.use((config) => {
      // Gắn token nếu có. Đọc mỗi request (không đọc 1 lần lúc khởi tạo) để luôn lấy token mới nhất sau đăng nhập.
      const token = authService.getToken()
      if (token) config.headers.Authorization = `Bearer ${token}`

      // Bật overlay loading (chỉ phía client).
      if (typeof window !== 'undefined' && !config.skipLoader) {
        loaderService.show()
        this.loading.add(config)
      }
      return config
    })

    // Response Interceptor
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        this.hideLoader(response.config)
        response.data = this.normalizeMessage(response.data)
        return response
      },
      (error: AxiosError) => {
        this.hideLoader(error.config)
        return this.handleError(error)
      },
    )
  }

  private hideLoader(config?: InternalAxiosRequestConfig): void {
    if (config && this.loading.delete(config)) loaderService.hide()
  }

  /** BaseResponse thiếu `message` thì điền từ `errors` hoặc "Thành công", để UI luôn có câu thông báo. */
  private normalizeMessage(data: unknown): unknown {
    const body = data as Partial<BaseResponse> | null
    if (!body || typeof body !== 'object' || !('succeeded' in body) || body.message != null) return data
    const message = body.errors ? [body.errors].flat().join(', ') : body.succeeded ? 'Thành công' : ''
    return { ...body, message }
  }

  /** Đổi AxiosError thành ApiError có message tiếng Việt; xử lý chung 401/403. */
  private handleError(error: AxiosError): Promise<never> {
    const apiError: ApiError = { message: ERROR_MESSAGES.UNKNOWN_ERROR }
    const showToast = !error.config?.skipErrorToast

    if (error.response) {
      // Server có trả response với status lỗi
      const { status, data } = error.response
      const body = (data ?? {}) as { message?: string; errors?: string[] | string }
      const errors = body.errors ? [body.errors].flat() : undefined
      apiError.status = status
      apiError.errors = errors

      switch (status) {
        case HTTP_STATUS.BAD_REQUEST:
          apiError.message = body.message || errors?.join(', ') || ERROR_MESSAGES.BAD_REQUEST
          break
        case HTTP_STATUS.UNAUTHORIZED: {
          apiError.message = ERROR_MESSAGES.UNAUTHORIZED
          // Chỉ coi là hết phiên khi request có gửi token. Request công khai trước khi đăng nhập
          // (vd lấy public key) không có token: 401 ở đó không được đá về /login, nếu không
          // đứng ở /login sẽ bị reload lặp vô hạn.
          const hadToken = Boolean(error.config?.headers?.Authorization)
          if (hadToken) {
            notify.error(ERROR_MESSAGES.UNAUTHORIZED)
            authService.logout()
          }
          break
        }
        case HTTP_STATUS.FORBIDDEN:
          apiError.message = body.message || ERROR_MESSAGES.FORBIDDEN
          if (showToast) notify.error(apiError.message)
          break
        case HTTP_STATUS.NOT_FOUND:
          apiError.message = body.message || ERROR_MESSAGES.NOT_FOUND
          break
        case HTTP_STATUS.INTERNAL_SERVER_ERROR:
          apiError.message = ERROR_MESSAGES.SERVER_ERROR
          break
        default:
          apiError.message = body.message || errors?.join(', ') || ERROR_MESSAGES.UNKNOWN_ERROR
      }
    } else if (error.code === 'ECONNABORTED') {
      // Quá thời gian chờ (kiểm tra trước error.request vì timeout cũng có error.request)
      apiError.message = ERROR_MESSAGES.TIMEOUT_ERROR
    } else if (error.request) {
      // Đã gửi nhưng không nhận được response: mất mạng, sai địa chỉ, bị CORS chặn
      apiError.message = ERROR_MESSAGES.NETWORK_ERROR
    }

    if (env.production === false) console.error('❌ API Error:', apiError)
    return Promise.reject(apiError)
  }

  // ---- HTTP Methods: trả thẳng body ----
  public get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<BaseResponse<T>> {
    return this.instance.get(url, config).then((res) => res.data)
  }

  public post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<BaseResponse<T>> {
    return this.instance.post(url, data, config).then((res) => res.data)
  }

  public put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<BaseResponse<T>> {
    return this.instance.put(url, data, config).then((res) => res.data)
  }

  public patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<BaseResponse<T>> {
    return this.instance.patch(url, data, config).then((res) => res.data)
  }

  public delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<BaseResponse<T>> {
    return this.instance.delete(url, config).then((res) => res.data)
  }

  /** Upload 1 file (field "file"), onProgress nhận phần trăm 0–100. */
  public upload<T = unknown>(url: string, file: File, onProgress?: (percent: number) => void): Promise<BaseResponse<T>> {
    const formData = new FormData()
    formData.append('file', file)
    return this.instance
      .post(url, formData, {
        onUploadProgress: (e) => {
          if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
        },
      })
      .then((res) => res.data)
  }

  /** Tải file về máy với tên filename. */
  public download(url: string, filename = 'download', config?: AxiosRequestConfig): Promise<void> {
    return this.instance.get<Blob>(url, { ...config, responseType: 'blob' }).then((res) => {
      const href = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = href
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(href)
    })
  }

  /** Instance axios gốc cho trường hợp đặc biệt (vẫn đi qua interceptor). */
  public getInstance(): AxiosInstance {
    return this.instance
  }
}

export const axiosClient = new AxiosClient()
