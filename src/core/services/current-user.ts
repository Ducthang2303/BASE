/**
 * Người dùng doanh nghiệp đang dùng cổng (giả lập). Header hiện tên + menu tài khoản, Trang chủ trỏ "Xem tất cả"
 * của khối Sự kiện sang danh sách sự kiện dành cho doanh nghiệp.
 * ponytail: chưa có màn đăng nhập (/login chưa dựng) nên bật tài khoản mẫu như Figma (Nguyễn Minh An – Công ty
 * CP Công nghệ An Phú). Khi có đăng nhập thật: đặt DEMO_DN_LOGIN = false và lấy user từ authService.
 */

import { CURRENT_COMPANY } from '@/core/services/event-registrations'

export const DEMO_DN_LOGIN = true

export const CURRENT_DN_USER = {
  name: 'Nguyễn Minh An',
  initials: 'NA',
  role: 'Người dùng DNNVV',
  company: CURRENT_COMPANY.name,
}

/** Thông tin liên hệ điền sẵn vào biểu mẫu phản ánh (dữ liệu mẫu theo Figma). */
export const CURRENT_DN_CONTACT = {
  email: 'an.nguyen@anphu.example.vn',
  phone: '0912 345 678',
  address: 'Số 18, đường Duy Tân, phường Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
}

/** Lối vào các màn riêng của doanh nghiệp: dùng cho menu tài khoản (header). */
export const DN_ACCOUNT_LINKS = [
  // Đứng đầu: trang hồ sơ trước đó chỉ vào được từ màn kết quả nộp hồ sơ.
  { href: '/ho-so-cua-toi', label: 'Hồ sơ của tôi' },
  { href: '/su-kien/danh-sach', label: 'Danh sách sự kiện' },
  { href: '/su-kien/cua-toi', label: 'Sự kiện của tôi' },
]

/** Tài khoản Quản trị hệ thống mẫu: ô thứ hai trên header (HeaderAccount). */
export const CURRENT_ADMIN_USER = {
  name: 'Quản trị viên',
  initials: 'QT',
  role: 'Quản trị hệ thống',
  company: 'Cổng thông tin DNNVV',
}

export const ADMIN_PATHS = ['/tiep-nhan-phan-anh']

export const ADMIN_ACCOUNT_LINKS = [{ href: '/tiep-nhan-phan-anh', label: 'Tiếp nhận phản ánh' }]

/** Màn riêng của doanh nghiệp: đang ở đây thì header chọn tài khoản doanh nghiệp. */
export const DN_PATHS = ['/ho-so-cua-toi', '/phan-anh-kien-nghi', '/su-kien/cua-toi']
