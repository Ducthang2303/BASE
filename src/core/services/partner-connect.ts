/**
 * Dữ liệu Kết nối nhà cung cấp, đối tác (trang /ho-tro-doanh-nghiep/ket-noi-doi-tac).
 * ponytail: dữ liệu mẫu theo ảnh thiết kế "Kết nối nhà cung cấp, đối tác" (web) và "Mobile - ... 2".
 * 3 mục đầu mỗi khối đúng như ảnh; mỗi khối có 9 mục để carousel web đủ 3 trang (3 chấm như ảnh).
 * Ô logo ảnh web ("HH") và ảnh mobile ("VX") khác nhau nên giữ cả hai (logo / mobileLogo).
 * Khi có API: thay thân getPartnerConnect() bằng lời gọi API, giữ nguyên kiểu trả về.
 */

export const PARTNER_CONNECT_PATH = '/ho-tro-doanh-nghiep/ket-noi-doi-tac'

export type ConnectLogo = { text: string; color: string }

export type ConnectItem = {
  id: string
  name: string
  tags: string[]
  description: string
  /** Không có (sản phẩm) thì hiện ô ảnh giữ chỗ. */
  logo?: ConnectLogo
  mobileLogo?: ConnectLogo
}

export type ConnectSection = {
  key: 'profiles' | 'requests' | 'products'
  title: string
  moreHref?: string
  /** Dòng đếm trên điện thoại, vd "128 doanh nghiệp". */
  total: number
  unit: string
  /** Nhãn sắp xếp trên điện thoại. */
  sortLabel: string
  /** Tên in hoa (hồ sơ, yêu cầu) hay giữ nguyên (sản phẩm). */
  uppercase: boolean
  items: ConnectItem[]
}

export type ConnectStat = { value: string; label: string }

export type PartnerConnectData = { stats: ConnectStat[]; sections: ConnectSection[] }

const RED = '#c8102e'
const BLUE = '#0b5fa7'
const GREEN = '#43a047'

const hh = (color: string): ConnectLogo => ({ text: 'HH', color })
const vx = (color: string): ConnectLogo => ({ text: 'VX', color })

const PROFILES: ConnectItem[] = [
  {
    id: 'sai-gon-o2o',
    name: 'Công ty TNHH Thương mại Dịch vụ Sài Gòn O2O',
    tags: ['Nhà cung cấp', 'Thương mại điện tử'],
    description: 'Cung cấp giải pháp bán hàng đa kênh, chuyển đổi số và dịch vụ TMĐT.',
    logo: hh('#ffe100'),
    mobileLogo: vx(GREEN),
  },
  {
    id: 'legal-c',
    name: 'Công ty TNHH Tư vấn Legal C',
    tags: ['Đối tác', 'Tư vấn pháp lý'],
    description: 'Tư vấn pháp lý doanh nghiệp, hỗ trợ thủ tục đầu tư, thành lập và sở hữu trí tuệ.',
    logo: hh(RED),
    mobileLogo: vx(BLUE),
  },
  {
    id: 'nam-viet',
    name: 'Công ty TNHH Thương mại và Tư vấn Xây dựng Nam Việt',
    tags: ['Nhà cung cấp', 'Xây dựng, bất động sản'],
    description: 'Tư vấn, thiết kế và thi công xây dựng công trình dân dụng, công nghiệp.',
    logo: hh(BLUE),
    mobileLogo: vx('#b04a6a'),
  },
  {
    id: 'an-phu',
    name: 'Công ty cổ phần Công nghệ An Phú',
    tags: ['Nhà cung cấp', 'Công nghệ thông tin'],
    description: 'Phát triển phần mềm quản trị doanh nghiệp, hạ tầng đám mây cho DNNVV.',
    logo: hh(BLUE),
  },
  {
    id: 'mien-tay',
    name: 'Công ty TNHH Thực phẩm sạch Miền Tây',
    tags: ['Nhà cung cấp', 'Chế biến thực phẩm'],
    description: 'Cung cấp nông sản, thực phẩm sạch đạt chuẩn VietGAP cho chuỗi bán lẻ.',
    logo: hh(GREEN),
  },
  {
    id: 'hong-ha',
    name: 'Công ty TNHH Dệt may Hồng Hà',
    tags: ['Đối tác', 'Dệt may'],
    description: 'Gia công may mặc xuất khẩu, nhận đơn hàng vừa và nhỏ.',
    logo: hh(RED),
  },
  {
    id: 'tan-tien',
    name: 'Công ty TNHH Cơ khí Tân Tiến',
    tags: ['Nhà cung cấp', 'Cơ khí, chế tạo'],
    description: 'Gia công cơ khí chính xác, chế tạo khuôn mẫu và linh kiện công nghiệp.',
    logo: hh('#5f6b7a'),
  },
  {
    id: 'sao-mai',
    name: 'Công ty TNHH Giải pháp số Sao Mai',
    tags: ['Đối tác', 'Chuyển đổi số'],
    description: 'Tư vấn và triển khai giải pháp chuyển đổi số cho doanh nghiệp sản xuất.',
    logo: hh('#e07b1f'),
  },
  {
    id: 'minh-bach',
    name: 'Công ty TNHH Kế toán thuế Minh Bạch',
    tags: ['Nhà cung cấp', 'Tài chính, kế toán'],
    description: 'Dịch vụ kế toán, khai báo thuế và báo cáo tài chính trọn gói.',
    logo: hh('#6a4c93'),
  },
]

const REQUESTS: ConnectItem[] = [
  {
    id: 'cuoc-song-tot-lanh',
    name: 'Công ty CP Cuộc sống tốt lành',
    tags: ['Nhu cầu', 'Tìm nhà cung cấp nguyên liệu'],
    description: 'Tìm nhà cung cấp nguyên liệu đóng gói thân thiện môi trường, số lượng lớn, ổn định.',
    logo: hh(RED),
    mobileLogo: vx(GREEN),
  },
  {
    id: 'mas-global',
    name: 'Công ty TNHH MAS Global',
    tags: ['Nhu cầu', 'Hợp tác giải pháp công nghệ'],
    description: 'Tìm đối tác triển khai giải pháp AI trong quản trị và vận hành doanh nghiệp.',
    logo: hh(RED),
    mobileLogo: vx(GREEN),
  },
  {
    id: 'binh-minh',
    name: 'Công ty TNHH Vận tải Bình Minh',
    tags: ['Nhu cầu', 'Đối tác logistics'],
    description: 'Tìm đối tác logistics khu vực miền Bắc, đảm bảo thời gian và chi phí tối ưu.',
    logo: hh(RED),
    mobileLogo: vx(GREEN),
  },
  {
    id: 'viet-xanh',
    name: 'Công ty cổ phần Nông sản Việt Xanh',
    tags: ['Nhu cầu', 'Tìm đối tác phân phối'],
    description: 'Tìm nhà phân phối nông sản sấy khô tại các tỉnh phía Nam.',
    logo: hh(RED),
  },
  {
    id: 'dong-son',
    name: 'Công ty TNHH Thủ công mỹ nghệ Đông Sơn',
    tags: ['Nhu cầu', 'Tìm đối tác xuất khẩu'],
    description: 'Tìm đối tác xuất khẩu sản phẩm mây tre đan sang thị trường châu Âu.',
    logo: hh(RED),
  },
  {
    id: 'tay-bac',
    name: 'Công ty cổ phần Dược liệu Tây Bắc',
    tags: ['Nhu cầu', 'Tìm nhà cung cấp thiết bị'],
    description: 'Tìm nhà cung cấp dây chuyền sấy, chiết xuất dược liệu quy mô nhỏ.',
    logo: hh(RED),
  },
  {
    id: 'bien-xanh',
    name: 'Công ty TNHH Du lịch Biển Xanh',
    tags: ['Nhu cầu', 'Hợp tác truyền thông'],
    description: 'Tìm đối tác truyền thông số quảng bá tour du lịch biển miền Trung.',
    logo: hh(RED),
  },
  {
    id: 'dai-phat',
    name: 'Công ty cổ phần Xây dựng Đại Phát',
    tags: ['Nhu cầu', 'Tìm nhà cung cấp vật liệu'],
    description: 'Tìm nhà cung cấp vật liệu xây dựng xanh cho dự án nhà ở xã hội.',
    logo: hh(RED),
  },
  {
    id: 'an-phu-req',
    name: 'Công ty cổ phần Công nghệ An Phú',
    tags: ['Nhu cầu', 'Tuyển đối tác bán hàng'],
    description: 'Tìm đại lý phân phối phần mềm quản trị doanh nghiệp tại các tỉnh.',
    logo: hh(RED),
  },
]

const PRODUCTS: ConnectItem[] = [
  {
    id: 'thay-doi-giay-phep-hkd',
    name: 'Dịch vụ Thay đổi Giấy phép Hộ Kinh Doanh',
    tags: ['Dịch vụ'],
    description: 'Hỗ trợ thay đổi thông tin, ngành nghề Hộ kinh doanh nhanh chóng, đúng quy định.',
  },
  {
    id: 'thanh-lap-hkd',
    name: 'Dịch vụ thành lập Hộ Kinh Doanh',
    tags: ['Dịch vụ'],
    description: 'Tư vấn, chuẩn bị hồ sơ và hỗ trợ thành lập Hộ kinh doanh trọn gói.',
  },
  {
    id: 'giai-the-cong-ty',
    name: 'Dịch vụ giải thể công ty',
    tags: ['Dịch vụ'],
    description: 'Tư vấn và thực hiện thủ tục giải thể doanh nghiệp đúng quy định, nhanh và an toàn.',
  },
  {
    id: 'ke-toan-tron-goi',
    name: 'Dịch vụ kế toán trọn gói',
    tags: ['Dịch vụ'],
    description: 'Ghi sổ, lập báo cáo thuế và báo cáo tài chính hằng năm cho DNNVV.',
  },
  {
    id: 'dang-ky-nhan-hieu',
    name: 'Dịch vụ đăng ký nhãn hiệu',
    tags: ['Dịch vụ'],
    description: 'Tra cứu, nộp đơn và theo dõi đăng ký bảo hộ nhãn hiệu.',
  },
  {
    id: 'website-ban-hang',
    name: 'Thiết kế website bán hàng',
    tags: ['Sản phẩm'],
    description: 'Website bán hàng tích hợp thanh toán, quản lý đơn và kho.',
  },
  {
    id: 'phan-mem-hoa-don',
    name: 'Phần mềm hóa đơn điện tử',
    tags: ['Sản phẩm'],
    description: 'Phát hành, lưu trữ hóa đơn điện tử theo Nghị định 123/2020/NĐ-CP.',
  },
  {
    id: 'chu-ky-so',
    name: 'Chữ ký số doanh nghiệp',
    tags: ['Sản phẩm'],
    description: 'Cấp chứng thư số, token ký số cho kê khai thuế, hải quan, bảo hiểm.',
  },
  {
    id: 'tu-van-von',
    name: 'Tư vấn tiếp cận vốn vay',
    tags: ['Dịch vụ'],
    description: 'Chuẩn bị phương án kinh doanh, hồ sơ vay vốn ưu đãi cho DNNVV.',
  },
]

const DATA: PartnerConnectData = {
  stats: [
    { value: '220', label: 'Số doanh nghiệp được phê duyệt' },
    { value: '05', label: 'Số doanh nghiệp đăng tải yêu cầu' },
    { value: '20', label: 'Số sản phẩm được đăng tải thành công' },
  ],
  sections: [
    {
      key: 'profiles',
      title: 'Hồ sơ doanh nghiệp',
      moreHref: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep',
      total: 128,
      unit: 'doanh nghiệp',
      sortLabel: 'Tên A – Z',
      uppercase: true,
      items: PROFILES,
    },
    {
      key: 'requests',
      title: 'Doanh nghiệp đăng tải yêu cầu',
      total: 52,
      unit: 'yêu cầu',
      sortLabel: 'Mới nhất',
      uppercase: true,
      items: REQUESTS,
    },
    {
      key: 'products',
      title: 'Sản phẩm của doanh nghiệp',
      total: 86,
      unit: 'sản phẩm/dịch vụ',
      sortLabel: 'Mới nhất',
      uppercase: false,
      items: PRODUCTS,
    },
  ],
}

export async function getPartnerConnect(): Promise<PartnerConnectData> {
  return DATA
}
