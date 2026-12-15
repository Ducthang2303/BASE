'use client'

/**
 * Công tắc vai trò MÔ PHỎNG (Quản trị / Người điền) trên header để thử phân quyền e-form.
 * Bỏ khi e-form dùng đăng nhập thật (core/services/auth.ts).
 */
import { Segmented, Tooltip } from '@/shared/components/ui/antd'
import { roleLabels } from '@/core/utils/helpers/e-form-permissions'
import type { Role } from '@/core/types/e-form'
import { useRole } from './useRole'

const options = (Object.keys(roleLabels) as Role[]).map((value) => ({
  value,
  label: roleLabels[value],
}))

export function RoleSwitcher() {
  const { role, setRole } = useRole()
  return (
    <Tooltip title="Vai trò mô phỏng để thử phân quyền e-form">
      <Segmented<Role>
        size="small"
        options={options}
        value={role ?? 'admin'}
        disabled={!role}
        onChange={setRole}
        aria-label="Vai trò"
      />
    </Tooltip>
  )
}
