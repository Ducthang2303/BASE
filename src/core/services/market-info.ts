/**
 * Dữ liệu MẪU trang "Thông tin thị trường, ngành hàng" (theo Figma). Phần ngoài những gì Figma vẽ (thẻ ở trang
 * 2, 3 của carousel) là giả định để chấm vị trí có nội dung. Khi có API: thay thân getMarketInfo().
 */

import type { MarketInfo } from '@/core/types/market-info'

const APED = 'Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể'
const BINH_MINH = 'Viện Nghiên cứu Kinh tế Bình Minh'
const TOAN_NANG = 'Viện Năng suất Toàn Năng'
const SAO_VIET = 'Trung tâm Hội nhập và Thương mại Sao Việt'
const HONG_HA = 'Công ty CP Chứng khoán Hồng Hà'

type Featured = [title: string, org: string, date: string]
const FEATURED: Featured[] = [
  ['Sổ tay hướng dẫn thực hành đầu tư dự án hạ tầng xã hội', APED, '28/11/2025'],
  ['Báo cáo thường niên chuyển đổi kép 2025 – Trí tuệ nhân tạo và tác động đến doanh nghiệp', BINH_MINH, '18/11/2025'],
  ['Báo cáo chuyển đổi kép thường niên năm 2025 (bản tiếng Anh)', TOAN_NANG, '18/11/2025'],
  ['Báo cáo xu hướng tiêu dùng xanh tại thị trường trong nước', BINH_MINH, '05/11/2025'],
  ['Cẩm nang tiếp cận thị trường xuất khẩu cho doanh nghiệp nhỏ', SAO_VIET, '22/10/2025'],
  ['Triển vọng ngành logistics giai đoạn 2026 – 2030', HONG_HA, '10/10/2025'],
  ['Khảo sát chuyển đổi số trong doanh nghiệp nhỏ và vừa', APED, '30/09/2025'],
  ['Báo cáo năng suất lao động ngành chế biến, chế tạo', TOAN_NANG, '12/09/2025'],
  ['Thị trường vốn và khả năng tiếp cận tín dụng của doanh nghiệp', HONG_HA, '28/08/2025'],
]

type Supplier = [name: string, initials: string, color: string]
const SUPPLIERS: Supplier[] = [
  ['Công ty CP Chứng khoán An Phát', 'AP', '#1362a7'],
  [BINH_MINH, 'BM', '#1c8a5a'],
  ['Công ty TNHH Tư vấn Đông Á', 'ĐA', '#c0392b'],
  [SAO_VIET, 'SV', '#e08a1e'],
  [HONG_HA, 'HH', '#4a57c2'],
  [TOAN_NANG, 'TN', '#1a9cb0'],
  ['Công ty CP Logistics Bến Xanh', 'BX', '#1c8a5a'],
  ['Công ty TNHH Giải pháp số Sao Mai', 'SM', '#e08a1e'],
  ['Hiệp hội Doanh nghiệp nhỏ và vừa', 'HH', '#0b3d7a'],
  ['Công ty CP Nghiên cứu Thị trường Việt', 'TV', '#6b4c93'],
  ['Công ty TNHH Kiểm toán Minh Bạch', 'MB', '#b23a48'],
  ['Trung tâm Xúc tiến Đầu tư miền Trung', 'MT', '#5d6b7a'],
  ['Công ty CP Dữ liệu Đại Phát', 'ĐP', '#d4a017'],
  ['Viện Chiến lược Công Thương', 'CT', '#1362a7'],
  ['Công ty TNHH Tư vấn Tân Tiến', 'TT', '#2e8b57'],
]

export async function getMarketInfo(): Promise<MarketInfo> {
  return {
    featured: FEATURED.map(([title, org, date], i) => ({ id: `nb-${i}`, title, org, date })),
    suppliers: SUPPLIERS.map(([name, initials, color], i) => ({ id: `cc-${i}`, name, initials, color })),
    industries: [
      { label: 'Công nghiệp chế biến và chế tạo', icon: 'factory' },
      { label: 'Lưu trú và dịch vụ ăn uống', icon: 'hotel' },
      { label: 'Nông nghiệp, Lâm nghiệp và Thuỷ sản', icon: 'leaf' },
      { label: 'Thông tin và Chuyển đổi số', icon: 'chip' },
      { label: 'Vận tải và kho bãi', icon: 'truck' },
    ],
    markets: [
      { label: 'Thuế', icon: 'tax' },
      { label: 'Công nghệ', icon: 'cpu' },
      { label: 'Đầu tư', icon: 'coins' },
      { label: 'Khoa học công nghệ', icon: 'flask' },
      { label: 'Khoa học và công nghệ', icon: 'atom' },
      { label: 'Lao động', icon: 'people' },
    ],
    latest: [
      { id: 'm-1', title: 'Sổ tay hướng dẫn phương pháp triển khai dự án hạ tầng', org: APED, date: '15/07/2025', views: 611, downloads: 328, tone: 'blue' },
      { id: 'm-2', title: 'Tổng quan thị trường chè: thách thức và cơ hội', org: BINH_MINH, date: '28/11/2024', views: 74, downloads: 50, tone: 'green' },
      { id: 'm-3', title: 'Cẩm nang doanh nghiệp: hiệp định thương mại tự do', org: SAO_VIET, date: '10/05/2023', views: 165, downloads: 55, tone: 'red' },
      { id: 'm-4', title: 'Báo cáo triển vọng ngành điện năm 2023', org: HONG_HA, date: '10/04/2023', views: 98, downloads: 27, tone: 'orange' },
    ],
  }
}
