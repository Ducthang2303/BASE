/**
 * Helper JWT: giải mã payload (decodeJwt) và kiểm tra hết hạn (isTokenExpired, dựa vào claim exp).
 * Chỉ đọc, KHÔNG xác thực chữ ký: việc xác thực là của backend.
 */

export function decodeJwt<T = Record<string, unknown>>(token: string): T | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(payload)
    const utf8 = decodeURIComponent(
      binary
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(utf8) as T
  } catch {
    return null
  }
}

export function isTokenExpired(token: string): boolean {
  const decoded = decodeJwt<{ exp?: number }>(token)
  if (!decoded?.exp) return true
  return decoded.exp * 1000 < Date.now()
}
