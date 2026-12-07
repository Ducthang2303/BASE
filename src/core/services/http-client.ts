/**
 * HTTP client của app (thay HttpClient + EndpointBase bên Angular).
 * - request(): ghép base URL + path + params → chạy qua chuỗi interceptor → fetch.
 * - Thứ tự interceptor: responseNormalize → loader → auth → fetch (phần tử đầu bọc ngoài cùng).
 * - Body object → JSON; FormData → gửi nguyên (upload). Response JSON → object, file → Blob, 204 → null.
 * - Status ngoài 2xx → ném HttpError(status, body).
 * Thêm interceptor: viết trong core/interceptors/, thêm vào mảng `interceptors` bên dưới.
 */

import { env } from '@/config/env'
import { authInterceptor } from '@/core/interceptors/auth'
import { loaderInterceptor } from '@/core/interceptors/loader'
import { responseNormalizeInterceptor } from '@/core/interceptors/response-normalize'

export type HttpRequest = {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers: Headers
  params?: Record<string, unknown>
  body?: unknown
  /** Không bật overlay loading cho request này. */
  skipLoader?: boolean
  /** Truyền thẳng cho fetch, vd `{ next: { revalidate: 60 } }` khi gọi từ Server Component. */
  init?: RequestInit
}

export type HttpResponse<T = unknown> = { status: number; ok: boolean; body: T }
export type HttpHandler = (req: HttpRequest) => Promise<HttpResponse>
/** Interceptor: nhận request, gọi next(), có thể sửa cả request lẫn response. */
export type HttpInterceptorFn = (req: HttpRequest, next: HttpHandler) => Promise<HttpResponse>

export class HttpError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(`HTTP ${status}`)
  }
}

// Phần tử đầu bọc ngoài cùng: responseNormalize → loader → auth → fetch.
const interceptors: HttpInterceptorFn[] = [
  responseNormalizeInterceptor,
  loaderInterceptor,
  authInterceptor,
]

const fetchHandler: HttpHandler = async (req) => {
  const url = new URL(env.apiBaseUrl + req.url)
  for (const [key, value] of Object.entries(req.params ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  }

  let body: BodyInit | undefined
  if (req.body instanceof FormData) {
    body = req.body
  } else if (req.body !== undefined) {
    req.headers.set('Content-Type', 'application/json')
    body = JSON.stringify(req.body)
  }

  const res = await fetch(url, { ...req.init, method: req.method, headers: req.headers, body })
  const isJson = res.headers.get('content-type')?.includes('json')
  const data = res.status === 204 ? null : isJson ? await res.json() : await res.blob()
  return { status: res.status, ok: res.ok, body: data }
}

const handler = interceptors.reduceRight<HttpHandler>(
  (next, interceptor) => (req) => interceptor(req, next),
  fetchHandler,
)

/** Gọi API qua chuỗi interceptor. Status ngoài 2xx ném HttpError. */
export async function request<T>(
  req: Omit<HttpRequest, 'headers'> & { headers?: HeadersInit },
): Promise<T> {
  const res = await handler({ ...req, headers: new Headers(req.headers) })
  if (!res.ok) throw new HttpError(res.status, res.body)
  return res.body as T
}
