'use client'

/**
 * Hook đọc danh sách đăng ký tham dự của doanh nghiệp (core/services/event-registrations).
 * useSyncExternalStore: lúc hydrate dùng dữ liệu mẫu giống server (tránh lệch HTML), sau đó đọc localStorage
 * và tự cập nhật khi vừa đăng ký xong (kể cả ở tab khác).
 */

import { useSyncExternalStore } from 'react'
import {
  getRegistrations,
  getServerRegistrations,
  subscribeRegistrations,
} from '@/core/services/event-registrations'

export function useRegistrations() {
  return useSyncExternalStore(subscribeRegistrations, getRegistrations, getServerRegistrations)
}
