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
export type NavIcon = 'profile' | 'market' | 'partner' | 'program' | 'account' | 'news' | 'event' | 'ticket' | 'approve' | 'feedback'

export type NavLink = {
  href: string
  label: string
  /** Dòng mô tả nhỏ dưới tên (chỉ hiện trong bottom sheet trên điện thoại, theo Figma). */
  description?: string
  icon?: NavIcon
  /** Nhãn nhỏ sau tên, vd "Quản trị" để phân biệt màn của quản trị viên. */
  tag?: string
  /** Menu cấp con, hiện thụt vào ngay dưới mục cha (luôn mở: cảm ứng không có rê chuột). */
  children?: NavLink[]
}

/**
 * Mục menu chính; có children thì hiện danh mục thả xuống (desktop) / bottom sheet (điện thoại).
 * also: đường dẫn khác cũng làm sáng mục này (trang không nằm trong danh mục con, vd Văn bản pháp luật).
 */
export type NavItem = NavLink & { also?: string[] }

/** Trải phẳng mọi cấp, để biết đường dẫn đang xem có thuộc một nhóm menu không. */
export const flattenLinks = (links: NavLink[]): NavLink[] =>
  links.flatMap((link) => [link, ...flattenLinks(link.children ?? [])])

const supportChildren: NavLink[] = [
  {
    href: '/ho-tro-doanh-nghiep/ho-so-doanh-nghiep',
    label: 'Hồ sơ doanh nghiệp',
    description: 'Tra cứu hồ sơ DNNVV',
    icon: 'profile',
    // Trang nằm ngoài /ho-tro-doanh-nghiep (footer, trang chủ đã trỏ sẵn); là cấp con nên menu cha vẫn sáng.
    children: [
      {
        href: '/phan-anh-kien-nghi',
        label: 'Phản ánh, kiến nghị',
        description: 'Gửi và theo dõi phản ánh',
        icon: 'feedback',
      },
      // Chưa phân quyền nên ai cũng thấy; nhãn "Quản trị" để phân biệt. Có đăng nhập thật thì lọc theo vai trò.
      {
        href: '/tiep-nhan-phan-anh',
        label: 'Tiếp nhận phản ánh',
        description: 'Tiếp nhận, xử lý phản ánh',
        icon: 'approve',
        tag: 'Quản trị',
      },
      {
        href: '/ho-tro-doanh-nghiep/thong-tin-thi-truong',
        label: 'Thông tin thị trường – ngành hàng',
        description: 'Báo cáo ngành, bản tin thị trường',
        icon: 'market',
      },
    ],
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

// Figma sự kiện (767:3246...) đặt Sự kiện dưới Tin tức (menu sáng "Tin tức", breadcrumb Tin tức › Sự kiện)
// nên Sự kiện là mục con của Tin tức thay vì mục riêng trên menu chính.
const newsChildren: NavLink[] = [
  { href: '/tin-tuc', label: 'Tin tức, thông báo', description: 'Tin hoạt động, chính sách mới', icon: 'news' },
  { href: '/su-kien', label: 'Sự kiện doanh nghiệp', description: 'Hội nghị, hội thảo, triển lãm', icon: 'event' },
  { href: '/su-kien/danh-sach', label: 'Đăng ký tham dự sự kiện', description: 'Lọc sự kiện, đăng ký, nhận vé QR', icon: 'ticket' },
  { href: '/su-kien/cua-toi', label: 'Sự kiện của tôi', description: 'Sự kiện đã đăng ký, mã QR check-in', icon: 'account' },
  // Màn của Biên tập viên (nhánh CongDNNVV-dev); gộp vào đây vì menu chính không còn danh mục thả xuống.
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
    /** Logo nền trong, chữ "ED" đổi xanh sáng để nổi trên header navy khổ điện thoại (ảnh Trang chủ mobile 15/12). */
    logoLight: '/images/logo-aped-light.png',
    parent: 'Bộ Tài chính',
    // Tách 2 dòng đúng như Figma; để CSS tự xuống dòng thì vị trí ngắt đổi theo font.
    nameLines: ['Cục Phát triển doanh nghiệp tư nhân', 'và Kinh tế tập thể'],
  },
  // ponytail: các route ngoài /gioi-thieu, /tin-tuc và các trang đã dựng chưa có trang → tạm ra 404; thêm trang thì giữ nguyên href.
  nav: [
    { href: '/gioi-thieu', label: 'Giới thiệu' },
    // Không có danh mục thả xuống (user chốt 14/12). Mục Sự kiện vẫn vào được qua sheet "Thêm" (newsLinks).
    { href: '/tin-tuc', label: 'Tin tức' },
    // Menu 5 mục theo Figma Trang chủ / Giới thiệu (ảnh thiết kế user gửi 14/12): Văn bản pháp luật và
    // Phản ánh kiến nghị không còn ở menu chính (vẫn vào được từ ô dịch vụ trang chủ, footer, khối Hỗ trợ DN).
    { href: '/thu-tuc-hanh-chinh', label: 'Thủ tục hành chính' },
    // Văn bản pháp luật không có ở danh mục con nhưng ảnh thiết kế (web chi tiết, mobile) sáng mục Hỗ trợ DN.
    { href: '/ho-tro-doanh-nghiep', label: 'Hỗ trợ Doanh nghiệp', children: supportChildren, also: ['/van-ban-phap-luat'] },
    // User đổi mục Liên hệ thành FAQ (15/12). ponytail: trang /hoi-dap chưa có, đang ra 404 như các link Hỏi đáp khác.
    { href: '/hoi-dap', label: 'FAQ' },
  ] satisfies NavItem[] as NavItem[],
  /** Mục con của Tin tức (Sự kiện...): không hiện ở menu chính, MobileTabBar đưa vào sheet "Thêm". */
  newsLinks: newsChildren,
  /** Liên kết nhanh cạnh nút Đăng nhập trên header. */
  quickLinks: [
    { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng' },
    { href: '/hoi-dap', label: 'Hỏi đáp' },
  ],
  /** Khối "Hỗ trợ doanh nghiệp" (SupportBox) ở trang chủ và trang Giới thiệu. */
  supportLinks: [
    { href: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng' },
    { href: '/hoi-dap', label: 'Câu hỏi thường gặp (FAQ)' },
    { href: '/phan-anh-kien-nghi', label: 'Gửi phản ánh, kiến nghị' },
    { href: '/lien-he', label: 'Liên hệ bộ phận hỗ trợ' },
  ],
  /** Cổng/hệ thống liên kết (Figma "Liên kết hệ thống", trang Giới thiệu). Link ngoài, mở tab mới. */
  systemLinks: [
    { href: 'https://dichvucong.gov.vn', label: 'Cổng Dịch vụ công quốc gia' },
    { href: 'https://dangkykinhdoanh.gov.vn', label: 'Cổng thông tin quốc gia về đăng ký doanh nghiệp' },
    { href: 'https://htx.gov.vn', label: 'Cổng thông tin quốc gia về hợp tác xã' },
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
          { href: '/gioi-thieu', label: 'Giới thiệu' },
          { href: '/tin-tuc', label: 'Tin tức' },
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
    // ponytail: số điện thoại/email theo ảnh thiết kế Trang chủ; Figma Giới thiệu ghi "(cấu hình CMS)",
    // khi có CMS thì đọc từ đó.
    contact: [
      'Địa chỉ: Số 54 Nguyễn Chí Thanh, Đống Đa, Hà Nội',
      'Điện thoại: 081.7798899 - Fax: 080.49924',
      'Email: info@business.gov.vn',
    ],
  },
}
