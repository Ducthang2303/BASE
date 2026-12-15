'use client'

/**
 * Hook `useRole()`: vai trò e-form hiện tại (mô phỏng, lưu localStorage) + `can(action)`.
 * Dùng useSyncExternalStore để render server/client khớp nhau (server trả `null`).
 */
import { useCallback, useSyncExternalStore } from 'react'
import type { Role } from '@/core/types/e-form'
import { can, type Action } from '@/core/utils/helpers/e-form-permissions'

// Phân quyền MÔ PHỎNG: vai trò lưu ở localStorage, chỉ chặn ở giao diện.
// Khi có đăng nhập thật, thay phần đọc/ghi dưới đây bằng vai trò từ phiên đăng nhập.
const KEY = 'e-form:role'
const EVENT = 'e-form:role-change'

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

const getSnapshot = (): Role => (localStorage.getItem(KEY) === 'user' ? 'user' : 'admin')
const getServerSnapshot = (): Role | null => null

export function useRole() {
  const role = useSyncExternalStore<Role | null>(subscribe, getSnapshot, getServerSnapshot)
  const setRole = useCallback((next: Role) => {
    localStorage.setItem(KEY, next)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  const allowed = useCallback((action: Action) => role !== null && can(role, action), [role])
  /** `role === null` khi đang render phía server / trước khi hydrate. */
  return { role, ready: role !== null, setRole, can: allowed }
}
