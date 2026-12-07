/**
 * Service xác thực phía client: lưu/đọc token, thông tin user, đăng xuất.
 * - Token lưu trong cookie TOKEN_KEY để proxy.ts (server) cũng đọc được.
 * - User lưu trong localStorage (USER_KEY).
 * - logout(): xoá dữ liệu (giữ lại tên đăng nhập đã nhớ), reload sang /login?returnUrl=...
 */

import { LOGIN_PATH, REMEMBER_USERNAME_KEY, TOKEN_KEY, USER_KEY } from '@/core/utils/constants/auth'
import { isTokenExpired } from '@/core/utils/helpers/jwt'

const isBrowser = () => typeof window !== 'undefined'

// ponytail: chỉ chạy phía client. Request gọi từ Server Component không gắn token;
// cần thì đọc cookie qua `cookies()` của next/headers trong server code.
export const authService = {
  getToken(): string | null {
    if (!isBrowser()) return null
    const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_KEY}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
  },

  saveToken(token: string): void {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; Path=/; SameSite=Lax${secure}`
  },

  isLoggedIn(): boolean {
    const token = this.getToken()
    return !!token && !isTokenExpired(token)
  },

  getUser<T>(): T | null {
    if (!isBrowser()) return null
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as T | null
    } catch {
      return null
    }
  },

  saveUser(user: unknown): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  logout(): void {
    if (!isBrowser()) return
    const remembered = localStorage.getItem(REMEMBER_USERNAME_KEY)
    localStorage.clear()
    if (remembered) localStorage.setItem(REMEMBER_USERNAME_KEY, remembered)
    document.cookie = `${TOKEN_KEY}=; Path=/; Max-Age=0`
    const returnUrl = location.pathname + location.search
    // Reload toàn trang để xoá sạch state client, không dùng router.push.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.href = `${LOGIN_PATH}?returnUrl=${encodeURIComponent(returnUrl)}`
  },
}
