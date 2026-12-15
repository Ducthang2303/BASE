/**
 * Thông tin site: tên, mô tả, domain, ảnh OG, locale, cơ quan chủ quản, menu chính (nav),
 * liên kết nhanh trên header, cột footer, tab đáy trên điện thoại.
 * Dùng cho metadata SEO, JSON-LD, Header/Nav/Footer/MobileTabBar, trang 404.
 * Thêm/đổi mục menu: sửa ở đây, không viết cứng link trong component layout.
 */

import { env } from '@/config/env'

/**
 * Tên icon của mục menu con. Lưu tên (chuỗi) thay vì component icon để file này vẫn là dữ liệu thuần,
 * import được cả ở server (metadata) lẫn client; Nav map tên → icon antd.
 */
export type NavIcon = 'profile' | 'market' | 'partner' | 'program' | 'account' | 'news' | 'event' | 'approve'

export type NavLink = {
  href: string
  label: string
  /** Dòng mô tả nhỏ dưới tên (chỉ hiện trong bottom sheet trên điện thoại, theo Figma). */
  description?: string
  icon?: NavIcon
}

/** Mục menu chính; có children thì hiện danh mục thả xuống (desktop) / bottom sheet (điện thoại). */
export type NavItem = NavLink & { children?: NavLink[] }

// Sự kiện nằm trong danh mục thả xuống của "Tin tức" (yêu cầu khách), không còn là mục menu riêng.
const newsChildren: NavLink[] = [
  { href: '/blog', label: 'Tin tức', description: 'Tin mới, thông báo', icon: 'news' },
  {
    href: '/quan-ly-su-kien',
    label: 'Quản lý sự kiện',
    description: 'Tạo, duyệt, đăng tải sự kiện và bài tổng hợp',
    icon: 'event',
  },
  // Màn của vai trò Kiểm duyệt nội dung; chưa có phân quyền thật nên ai cũng thấy (giống Quản lý sự kiện).
  {
    href: '/phe-duyet-su-kien',
    label: 'Phê duyệt sự kiện',
    description: 'Duyệt sự kiện và bài tổng hợp chờ phê duyệt',
    icon: 'approve',
  },
]

const supportChildren: NavLink[] = [
  {
    href: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep',
    label: 'Hồ sơ doanh nghiệp',
    description: 'Tra cứu hồ sơ DNNVV',
    icon: 'profile',
  },
  {
    href: '/ho-tro-doanh-nghiep/thong-tin-thi-truong',
    label: 'Thông tin thị trường – ngành hàng',
    description: 'Báo cáo ngành, bản tin thị trường',
    icon: 'market',
  },
  {
    href: '/ho-tro-doanh-nghiep/ket-noi-doi-tac',
    label: 'Kết nối nhà cung cấp – đối tác',
    description: 'Tìm nhà cung cấp, đối tác phù hợp',
    icon: 'partner',
  },
  {
    href: '/ho-tro-doanh-nghiep/chuong-trinh-ho-tro',
    label: 'Chương trình hỗ trợ DNNVV',
    description: 'Chương trình, Voucher, ĐK tham gia',
    icon: 'program',
  },
]

// Domain chỉ đọc qua siteConfig.url (env NEXT_PUBLIC_SITE_URL, xem config/env.ts).
export const siteConfig = {
  name: 'Cổng thông tin doanh nghiệp nhỏ và vừa',
  shortName: 'Cổng TTDNNVV',
  description: 'Kênh thông tin, chính sách và hỗ trợ doanh nghiệp nhỏ và vừa (DNNVV).',
  url: env.siteUrl,
  ogImage: '/og-default.jpg',
  locale: 'vi_VN',
  /** Logo + tên cơ quan ở header (Figma: "Biểu trưng APED và tên cơ quan"). */
  agency: {
    logo: '/images/logo-aped.png',
    parent: 'Bộ Tài chính',
    // Tách 2 dòng đúng như Figma; để CSS tự xuống dòng thì vị trí ngắt đổi theo font.
    nameLines: ['Cục Phát triển doanh nghiệp tư nhân', 'và Kinh tế tập thể'],
  },
  // ponytail: các route ngoài /about, /blog chưa có trang → tạm ra 404; thêm trang thì giữ nguyên href.
  nav: [
    { href: '/about', label: 'Giới thiệu' },
    { href: '/blog', label: 'Tin tức', children: newsChildren },
    { href: '/van-ban-phap-luat', label: 'Văn bản pháp luật' },
    { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục hành chính' },
    { href: '/ho-tro-doanh-nghiep', label: 'Hỗ trợ doanh nghiệp', children: supportChildren },
    { href: '/phan-anh-kien-nghi', label: 'Phản ánh kiến nghị' },
  ] satisfies NavItem[] as NavItem[],
  /** Liên kết nhanh cạnh nút Đăng nhập trên header. */
  quickLinks: [
    { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng' },
    { href: '/hoi-dap', label: 'Hỏi đáp' },
  ],
  /** Cột footer: cột đầu là thông tin cơ quan (chữ thường), các cột sau là danh sách link. */
  footer: {
    /** Tiêu đề cột đầu (Figma ghi tên ngắn, khác siteConfig.name đầy đủ dùng cho SEO). */
    title: 'Cổng thông tin doanh nghiệp',
    about: [
      'Kênh thông tin, chính sách và hỗ trợ DNNVV',
      'Cơ quan chủ quản: Bộ Tài chính',
      'Đơn vị vận hành: Cục Phát triển doanh nghiệp tư nhân và Kinh tế tập thể',
    ],
    columns: [
      {
        title: 'Thông tin',
        links: [
          { href: '/about', label: 'Giới thiệu' },
          { href: '/blog', label: 'Tin tức' },
          { href: '/van-ban-phap-luat', label: 'Văn bản pháp luật' },
          { href: '/nghien-cuu-thi-truong', label: 'Nghiên cứu thị trường' },
        ],
      },
      {
        title: 'Hỗ trợ',
        links: [
          { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng' },
          { href: '/phan-anh-kien-nghi', label: 'Phản ánh, kiến nghị' },
          { href: '/hoi-dap', label: 'Câu hỏi thường gặp' },
          { href: '/lien-he', label: 'Liên hệ' },
        ],
      },
    ],
    // ponytail: Figma ghi "(cấu hình CMS)"; chưa có CMS nên để chữ giữ chỗ, thay khi có nguồn dữ liệu.
    contact: ['Địa chỉ: (cấu hình CMS)', 'Điện thoại: (cấu hình CMS)', 'Email: (cấu hình CMS)'],
  },
}
