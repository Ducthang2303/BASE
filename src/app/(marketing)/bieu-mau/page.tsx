/**
 * Route `/bieu-mau`: danh sách form (noIndex, không vào sitemap).
 */

import { buildMetadata } from '@/core/utils/helpers/seo-metadata'
import { FormList } from '@/features/bieu-mau/FormList'

// Nội dung e-form nằm ở trình duyệt từng người → không index, không đưa vào sitemap.
export const metadata = buildMetadata({
  title: 'E-form',
  description: 'Tạo và quản lý biểu mẫu điện tử.',
  path: '/bieu-mau',
  noIndex: true,
})

export default function EFormListPage() {
  return (
    <>
      <h1>E-form</h1>
      <p>
        Tạo biểu mẫu nhiều bước, có điều kiện hiển thị và tải file. Bản base hiện lưu dữ liệu trên
        trình duyệt này; vai trò ở góc trên chỉ là mô phỏng để thử phân quyền.
      </p>
      <FormList />
    </>
  )
}
