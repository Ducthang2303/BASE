'use client'

/**
 * Overlay loading toàn màn hình, hiện khi còn request API đang chạy (đọc loaderService).
 * Đã gắn sẵn trong app/layout.tsx, không cần đặt lại ở trang khác.
 */

import { useSyncExternalStore } from 'react'
import { Spin } from 'antd'
import { loaderService } from '@/core/services/loader'

/** Overlay loading khi còn request chạy qua loaderInterceptor. */
export function GlobalLoader() {
  const loading = useSyncExternalStore(loaderService.subscribe, loaderService.isLoading, () => false)
  return <Spin fullscreen spinning={loading} />
}
