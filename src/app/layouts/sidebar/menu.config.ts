import { P } from '@core/constants/permissions.constants'

export interface MenuItem {
  label: string
  icon?: string // đường dẫn trong public/
  route?: string
  permissions?: string[] // cần ít nhất 1 mã; bỏ trống = ai đăng nhập cũng thấy
  children?: MenuItem[]
}

// Thêm page mới vào sidebar: khai báo tại đây, quyền khớp data.permissions của route
export const MENU_ITEMS: MenuItem[] = [
  {
    label: 'Trang chủ',
    icon: '/icons/sidebar/dashboard.svg',
    route: '/home',
  },
  {
    label: 'Quản trị hệ thống',
    icon: '/icons/iconsax/settings/setting2-linear.svg',
    children: [
      {
        label: 'Quản lý người dùng',
        route: '/quan-tri-he-thong/ql-nguoi-dung',
        permissions: [P.QT_NGUOIDUNG_XEMDS],
      },
    ],
  },
]
