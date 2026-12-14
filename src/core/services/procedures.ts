/**
 * Dữ liệu trang Thủ tục hành chính. Dùng ở app/(marketing)/thu-tuc-hanh-chinh/page.tsx.
 * Khi có API: thay phần thân getProcedures() bằng api.getList(...), giữ nguyên kiểu trả về.
 */

import { slugify } from '@/core/utils/helpers/slugify'

export type Procedure = {
  slug: string
  title: string
}

// ponytail: 3 thủ tục theo Figma, lưu cứng; thay bằng API khi backend có endpoint.
const TITLES = [
  'Đăng ký vào mạng lưới tư vấn viên',
  'Hỗ trợ tư vấn, công nghệ, phát triển nguồn nhân lực, khởi nghiệp sáng tạo và tham gia cụm liên kết ngành, chuỗi giá trị',
  'Hỗ trợ tư vấn, hướng dẫn hồ sơ, thủ tục chuyển đổi hộ kinh doanh thành doanh nghiệp',
]

export async function getProcedures(): Promise<Procedure[]> {
  return TITLES.map((title) => ({ slug: slugify(title), title }))
}
