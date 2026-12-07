/**
 * Bảng quyền e-form theo vai trò và hàm `can(role, action)`: nơi DUY NHẤT định nghĩa quyền.
 */

import type { Role } from '@/core/types/e-form'

export type Action =
  | 'form:create'
  | 'form:edit'
  | 'form:delete'
  | 'form:fill'
  | 'submission:view'
  | 'submission:delete'

export const roleLabels: Record<Role, string> = { admin: 'Quản trị', user: 'Người điền' }

// Nơi duy nhất định nghĩa quyền. Khi có server, role lấy từ phiên đăng nhập và
// server kiểm tra lại bằng chính bảng này.
const grants: Record<Role, ReadonlySet<Action>> = {
  admin: new Set<Action>([
    'form:create',
    'form:edit',
    'form:delete',
    'form:fill',
    'submission:view',
    'submission:delete',
  ]),
  user: new Set<Action>(['form:fill']),
}

export function can(role: Role, action: Action): boolean {
  return grants[role].has(action)
}
