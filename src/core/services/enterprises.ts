/**
 * Dữ liệu MẪU danh sách doanh nghiệp nhỏ và vừa (Figma "Hồ sơ doanh nghiệp"): 12 tên theo thiết kế, thêm vài
 * tên để có trang 2. Tỉnh, ngành nghề, loại hình là giả định để bộ lọc chạy được.
 * Khi có API: thay thân hàm getEnterprises bằng lời gọi api.getList, giữ nguyên kiểu trả về.
 */

import type { Enterprise } from '@/core/types/enterprise'

const CP = 'Công ty cổ phần'
const TNHH = 'Công ty TNHH'

type Row = [name: string, initials: string, color: string, province: string, district: string, industry: string]

const ROWS: Row[] = [
  ['Công ty Cổ phần Công nghệ An Phú', 'AP', '#1458a8', 'Hà Nội', 'Cầu Giấy', 'Công nghệ thông tin'],
  ['Công ty TNHH Thực phẩm sạch Miền Tây', 'MT', '#2e8b57', 'Cần Thơ', 'Ninh Kiều', 'Thực phẩm'],
  ['Công ty TNHH Dệt may Hồng Hà', 'HH', '#c8102e', 'Hà Nội', 'Long Biên', 'Dệt may'],
  ['Công ty Cổ phần Nông sản Việt Xanh', 'VX', '#3c9d4e', 'Đà Nẵng', 'Hải Châu', 'Nông nghiệp'],
  ['Công ty TNHH Cơ khí Tân Tiến', 'TT', '#5d6b7a', 'Hải Phòng', 'Hồng Bàng', 'Cơ khí'],
  ['Công ty TNHH Giải pháp số Sao Mai', 'SM', '#e07b1f', 'Hà Nội', 'Đống Đa', 'Công nghệ thông tin'],
  ['Công ty TNHH Thủ công mỹ nghệ Đông Sơn', 'ĐS', '#8b5a2b', 'Thanh Hóa', 'TP. Thanh Hóa', 'Thủ công mỹ nghệ'],
  ['Công ty TNHH Vận tải Bình Minh', 'BM', '#0b3d7a', 'TP. Hồ Chí Minh', 'Thủ Đức', 'Vận tải'],
  ['Công ty Cổ phần Dược liệu Tây Bắc', 'TB', '#6b4c93', 'Lào Cai', 'Sa Pa', 'Dược liệu'],
  ['Công ty TNHH Du lịch Biển Xanh', 'BX', '#1a9cb0', 'Đà Nẵng', 'Sơn Trà', 'Du lịch'],
  ['Công ty TNHH Kế toán thuế Minh Bạch', 'MB', '#b23a48', 'TP. Hồ Chí Minh', 'Quận 1', 'Dịch vụ kế toán'],
  ['Công ty Cổ phần Xây dựng Đại Phát', 'ĐP', '#d4a017', 'Hà Nội', 'Cầu Giấy', 'Xây dựng'],
  ['Công ty Cổ phần Phần mềm Lạc Việt Số', 'LV', '#1458a8', 'Hà Nội', 'Cầu Giấy', 'Công nghệ thông tin'],
  ['Công ty TNHH Gỗ nội thất Phú Gia', 'PG', '#8b5a2b', 'TP. Hồ Chí Minh', 'Thủ Đức', 'Thủ công mỹ nghệ'],
  ['Công ty Cổ phần Thủy sản Nam Hải', 'NH', '#1a9cb0', 'Cần Thơ', 'Cái Răng', 'Thực phẩm'],
  ['Công ty TNHH Bao bì Trường An', 'TA', '#5d6b7a', 'Hải Phòng', 'Lê Chân', 'Cơ khí'],
  ['Công ty Cổ phần Giáo dục Ươm Mầm', 'UM', '#e07b1f', 'Hà Nội', 'Đống Đa', 'Giáo dục'],
  ['Công ty TNHH Năng lượng Mặt Trời Việt', 'MV', '#2e8b57', 'Đà Nẵng', 'Hải Châu', 'Xây dựng'],
]

export async function getEnterprises(): Promise<Enterprise[]> {
  return ROWS.map(([name, initials, color, province, district, industry], i) => ({
    id: `dn-${i + 1}`,
    name,
    initials,
    color,
    province,
    district,
    industry,
    type: name.startsWith(CP) || name.startsWith('Công ty Cổ phần') ? CP : TNHH,
    updatedAt: `2026-11-${String(28 - i).padStart(2, '0')}`,
  }))
}
