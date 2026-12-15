/**
 * Dữ liệu Hồ sơ doanh nghiệp nhỏ và vừa (trang /ho-tro-doanh-nghiep/ho-so-doanh-nghiep).
 * ponytail: dữ liệu mẫu theo ảnh thiết kế "Hồ sơ doanh nghiệp danh sách - Bạn đọc": 12 doanh nghiệp vẽ trong ảnh
 * + phần sinh tự động cho đủ 400 kết quả như ảnh. Khi có API: thay thân getCompanies() bằng api.getList(...),
 * giữ nguyên kiểu trả về.
 */

export type CompanyType = 'tnhh' | 'co-phan' | 'tu-nhan' | 'hop-danh'

export const COMPANY_TYPE_LABELS: Record<CompanyType, string> = {
  tnhh: 'Công ty TNHH',
  'co-phan': 'Công ty cổ phần',
  'tu-nhan': 'Doanh nghiệp tư nhân',
  'hop-danh': 'Công ty hợp danh',
}

export type Company = {
  id: string
  name: string
  /** 2 chữ trên ô logo (vd "AP" cho "... An Phú"). */
  initials: string
  /** Màu nền ô logo. */
  color: string
  province: string
  district: string
  sector: string
  type: CompanyType
  /** yyyy-mm-dd, cho sắp xếp "Mới cập nhật". */
  updatedAt: string
}

export const COMPANY_SECTORS = [
  'Công nghệ thông tin',
  'Chế biến thực phẩm',
  'Dệt may',
  'Nông nghiệp',
  'Cơ khí, chế tạo',
  'Thủ công mỹ nghệ',
  'Vận tải, logistics',
  'Dược phẩm',
  'Du lịch',
  'Tài chính, kế toán',
  'Xây dựng',
]

export const PROVINCE_DISTRICTS: Record<string, string[]> = {
  'Hà Nội': ['Ba Đình', 'Hoàn Kiếm', 'Cầu Giấy', 'Đống Đa', 'Hai Bà Trưng', 'Thanh Xuân', 'Long Biên'],
  'TP. Hồ Chí Minh': ['Quận 1', 'Quận 3', 'Quận 7', 'Bình Thạnh', 'Tân Bình', 'Thủ Đức'],
  'Đà Nẵng': ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn'],
  'Hải Phòng': ['Hồng Bàng', 'Lê Chân', 'Ngô Quyền'],
  'Cần Thơ': ['Ninh Kiều', 'Cái Răng', 'Bình Thủy'],
  'Bắc Ninh': ['TP. Bắc Ninh', 'Từ Sơn', 'Yên Phong'],
  'Thanh Hóa': ['TP. Thanh Hóa', 'Sầm Sơn', 'Bỉm Sơn'],
  'Lào Cai': ['TP. Lào Cai', 'Sa Pa', 'Bát Xát'],
}
export const PROVINCES = Object.keys(PROVINCE_DISTRICTS)

// Màu ô logo theo ảnh thiết kế (AP xanh dương, MT xanh lá đậm, HH đỏ, ...).
const COLORS = [
  '#1458a8', '#2e8b57', '#c8102e', '#43a047', '#5f6b7a', '#e07b1f',
  '#8a5a2b', '#0b3d7a', '#6a4c93', '#1c9bb3', '#b03a48', '#d4a017',
]

type Seed = [name: string, province: string, sector: string]
// 12 doanh nghiệp trong ảnh thiết kế, đúng thứ tự trên lưới.
const DESIGN: Seed[] = [
  ['Công ty cổ phần Công nghệ An Phú', 'Hà Nội', 'Công nghệ thông tin'],
  ['Công ty TNHH Thực phẩm sạch Miền Tây', 'Cần Thơ', 'Chế biến thực phẩm'],
  ['Công ty TNHH Dệt may Hồng Hà', 'Hà Nội', 'Dệt may'],
  ['Công ty cổ phần Nông sản Việt Xanh', 'Thanh Hóa', 'Nông nghiệp'],
  ['Công ty TNHH Cơ khí Tân Tiến', 'Hải Phòng', 'Cơ khí, chế tạo'],
  ['Công ty TNHH Giải pháp số Sao Mai', 'Hà Nội', 'Công nghệ thông tin'],
  ['Công ty TNHH Thủ công mỹ nghệ Đông Sơn', 'Thanh Hóa', 'Thủ công mỹ nghệ'],
  ['Công ty TNHH Vận tải Bình Minh', 'TP. Hồ Chí Minh', 'Vận tải, logistics'],
  ['Công ty cổ phần Dược liệu Tây Bắc', 'Lào Cai', 'Dược phẩm'],
  ['Công ty TNHH Du lịch Biển Xanh', 'Đà Nẵng', 'Du lịch'],
  ['Công ty TNHH Kế toán thuế Minh Bạch', 'Hà Nội', 'Tài chính, kế toán'],
  ['Công ty cổ phần Xây dựng Đại Phát', 'Bắc Ninh', 'Xây dựng'],
]

// Từ chỉ ngành đứng trước tên riêng, theo thứ tự COMPANY_SECTORS.
const SECTOR_WORDS = [
  'Công nghệ', 'Thực phẩm', 'Dệt may', 'Nông sản', 'Cơ khí', 'Mỹ nghệ',
  'Logistics', 'Dược phẩm', 'Du lịch', 'Tư vấn tài chính', 'Xây dựng',
]
const PROPER_NAMES = [
  'Hòa Bình', 'Thành Công', 'Phú Thịnh', 'Hưng Long', 'Kim Ngân', 'Ánh Dương', 'Tân Phát', 'Hoàng Gia',
  'Phương Nam', 'Bắc Hà', 'Trường Sơn', 'Hồng Lam', 'Thiên Ân', 'Đức Minh', 'Gia Bảo', 'Quang Vinh',
  'Ngọc Lan', 'Sông Hồng', 'Hải Đăng', 'Toàn Thắng', 'Lạc Việt', 'Kiến Tường', 'Mai Linh', 'Thái Sơn',
  'Vạn Xuân', 'Bảo An', 'Phúc Lộc', 'Hùng Vương', 'Tràng An', 'Cửu Long', 'Đông Á', 'Nam Việt',
  'Thăng Long', 'Hạ Long', 'Tây Đô', 'Phú Quý',
]
const TYPES: CompanyType[] = ['tnhh', 'co-phan', 'tnhh', 'tu-nhan', 'co-phan', 'tnhh', 'hop-danh']
const TOTAL = 400

function initialsOf(name: string) {
  return name
    .split(' ')
    .slice(-2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

function typeOf(name: string): CompanyType {
  if (name.startsWith('Công ty cổ phần')) return 'co-phan'
  if (name.startsWith('Doanh nghiệp tư nhân')) return 'tu-nhan'
  if (name.startsWith('Công ty hợp danh')) return 'hop-danh'
  return 'tnhh'
}

function dateFor(i: number) {
  // Ngày cập nhật lùi dần từ 12/12/2026, mỗi doanh nghiệp cách nhau ~1 ngày.
  const d = new Date(Date.UTC(2026, 11, 12 - Math.floor(i * 0.9)))
  return d.toISOString().slice(0, 10)
}

function build(): Company[] {
  const list: Company[] = DESIGN.map(([name, province, sector], i) => ({
    id: `dn-${i + 1}`,
    name,
    initials: initialsOf(name),
    color: COLORS[i],
    province,
    district: PROVINCE_DISTRICTS[province][i % PROVINCE_DISTRICTS[province].length],
    sector,
    type: typeOf(name),
    updatedAt: dateFor(i),
  }))
  for (let i = list.length; i < TOTAL; i++) {
    const s = i % COMPANY_SECTORS.length
    const proper = PROPER_NAMES[Math.floor(i / COMPANY_SECTORS.length) % PROPER_NAMES.length]
    const type = TYPES[i % TYPES.length]
    const name = `${COMPANY_TYPE_LABELS[type]} ${SECTOR_WORDS[s]} ${proper}`
    const province = PROVINCES[(i * 3) % PROVINCES.length]
    const districts = PROVINCE_DISTRICTS[province]
    list.push({
      id: `dn-${i + 1}`,
      name,
      initials: initialsOf(name),
      color: COLORS[i % COLORS.length],
      province,
      district: districts[i % districts.length],
      sector: COMPANY_SECTORS[s],
      type,
      updatedAt: dateFor(i),
    })
  }
  return list
}

const COMPANIES = build()

export async function getCompanies(): Promise<Company[]> {
  return COMPANIES
}
