export const ACCESS_TOKEN_KEY = 'accessToken';

export const DEFAULT_OG_IMAGE = '/og-default.jpg';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

// Link công cụ trên header (icon trong public/icons/layout)
export const HEADER_LINKS = [
  { path: '/huong-dan-su-dung', label: 'Hướng dẫn sử dụng', icon: 'book' },
  { path: '/hoi-dap', label: 'Hỏi đáp', icon: 'help' },
];

// Menu sidebar CMS (icon trong public/icons/layout)
export const SIDEBAR_MENU = [
  {
    label: 'Giới thiệu cổng thông tin',
    icon: 'info',
    children: [{ path: '/gioi-thieu', label: 'Danh mục giới thiệu' }],
  },
  {
    label: 'Tin tức',
    icon: 'news',
    children: [
      { path: '/tin-tuc', label: 'Danh sách tin bài' },
      { path: '/tin-tuc/bai-viet-cua-toi', label: 'Bài viết của tôi' },
      { path: '/tin-tuc/viet-bai', label: 'Viết bài' },
      { path: '/tin-tuc/chuyen-muc', label: 'Chuyên mục' },
      { path: '/tin-tuc/tu-khoa', label: 'Từ khóa' },
    ],
  },
  {
    label: 'Quản lý trang nội dung',
    icon: 'pages',
    children: [
      { path: '/trang-noi-dung', label: 'Danh sách trang' },
      { path: '/trang-noi-dung/thiet-ke', label: 'Thiết kế trang' },
    ],
  },
  {
    label: 'Quản lý sự kiện',
    icon: 'calendar',
    children: [
      { path: '/su-kien', label: 'Danh sách sự kiện' },
      { path: '/su-kien/doanh-nghiep-tham-du', label: 'Danh sách doanh nghiệp tham dự' },
      { path: '/su-kien/don-vi-to-chuc', label: 'Đơn vị tổ chức' },
      { path: '/su-kien/hinh-thuc-to-chuc', label: 'Hình thức tổ chức' },
      { path: '/su-kien/the-su-kien', label: 'Thẻ sự kiện' },
    ],
  },
];

// Route tĩnh đưa vào sitemap
export const STATIC_ROUTES = ['/', '/gioi-thieu', '/tin-tuc'];
