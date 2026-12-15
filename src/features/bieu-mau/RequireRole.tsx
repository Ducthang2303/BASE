'use client'

/**
 * Chặn nội dung khi vai trò hiện tại thiếu quyền `action` (hiện trang 403 thay vì nội dung).
 * Chỉ chặn ở giao diện; khi có server phải kiểm tra lại quyền ở API.
 */
import Link from 'next/link'
import { Result, Spin } from '@/shared/components/ui/antd'
import { AppButton } from '@/shared/components/ui/AppButton'
import type { Action } from '@/core/utils/helpers/e-form-permissions'
import { useRole } from './useRole'

export function RequireRole({ action, children }: { action: Action; children: React.ReactNode }) {
  const { ready, can } = useRole()
  if (!ready) return <Spin />
  if (!can(action)) {
    return (
      <Result
        status="403"
        title="Không có quyền"
        subTitle="Vai trò hiện tại không được thực hiện thao tác này. Đổi vai trò ở góc trên để thử."
        extra={
          <Link href="/bieu-mau">
            <AppButton label="Về danh sách form" />
          </Link>
        }
      />
    )
  }
  return <>{children}</>
}
