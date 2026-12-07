'use client'

/**
 * Phân trang dùng chung (bản React của app-pagination bên quân huấn).
 * Hiện tổng số bản ghi, chọn số dòng/trang, ô "Đi đến". onChange(pageIndex, pageSize); đổi pageSize thì về trang 1.
 */

import { Pagination } from 'antd'

export type AppPaginationProps = {
  total: number
  /** Bắt đầu từ 1. */
  pageIndex: number
  pageSize: number
  /** Đổi pageSize thì pageIndex về 1. */
  onChange: (pageIndex: number, pageSize: number) => void
  pageSizeOptions?: number[]
  showTotal?: boolean
  showJump?: boolean
}

export function AppPagination({
  total,
  pageIndex,
  pageSize,
  onChange,
  pageSizeOptions = [10, 20, 50, 100],
  showTotal = true,
  showJump = true,
}: AppPaginationProps) {
  return (
    <Pagination
      className="app-pagination"
      total={total}
      current={pageIndex}
      pageSize={pageSize}
      pageSizeOptions={pageSizeOptions}
      showSizeChanger={showTotal}
      showQuickJumper={showJump}
      showTotal={showTotal ? (t) => `Tổng ${t}` : undefined}
      onChange={(page, size) => onChange(size !== pageSize ? 1 : page, size)}
    />
  )
}
