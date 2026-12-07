/**
 * Proxy của Next 16 (tên cũ: middleware): chạy phía server TRƯỚC khi render route.
 * Chỉ làm một việc: gọi authGuard cho các route khai báo trong config.matcher.
 * Thêm route cần đăng nhập: thêm pattern vào matcher (phải là chuỗi literal, Next đọc tĩnh lúc build).
 */

import type { NextRequest } from 'next/server'
import { authGuard } from '@/core/guard/auth-guard'

export function proxy(req: NextRequest) {
  return authGuard(req)
}

// Chỉ các route khai báo ở đây đi qua guard; trang công khai (SEO) không bị chặn.
// matcher phải là literal (Next đọc tĩnh lúc build).
export const config = {
  matcher: ['/login', '/quan-tri/:path*'],
}
