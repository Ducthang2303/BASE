/**
 * Guard xác thực chạy trong src/proxy.ts (phía server, trước khi render).
 * Tương đương AuthGuard + CustomAuthGuard bên quân huấn:
 * - Đã đăng nhập mà vào /login → chuyển về "/".
 * - Chưa đăng nhập (không có token hoặc token hết hạn) vào route được bảo vệ → /login?returnUrl=<trang đang vào>.
 * Đọc token từ cookie TOKEN_KEY (proxy không đọc được localStorage).
 */

import { NextResponse, type NextRequest } from 'next/server'
import { LOGIN_PATH, TOKEN_KEY } from '@/core/utils/constants/auth'
import { isTokenExpired } from '@/core/utils/helpers/jwt'

/** Trả về redirect hoặc next(). Route nào đi qua đây khai báo ở `config.matcher` trong src/proxy.ts. */
export function authGuard(req: NextRequest): NextResponse {
  const token = req.cookies.get(TOKEN_KEY)?.value
  const loggedIn = !!token && !isTokenExpired(token)
  const { pathname, search } = req.nextUrl

  if (pathname === LOGIN_PATH) {
    return loggedIn ? NextResponse.redirect(new URL('/', req.url)) : NextResponse.next()
  }
  if (!loggedIn) {
    const url = new URL(LOGIN_PATH, req.url)
    url.searchParams.set('returnUrl', pathname + search)
    return NextResponse.redirect(url)
  }
  // ponytail: chưa check quyền theo route, thêm khi có danh sách quyền trong token.
  return NextResponse.next()
}
