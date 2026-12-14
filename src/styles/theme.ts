/**
 * Theme antd toàn app (màu chủ đạo, bo góc, font). Được ConfigProvider trong AntdProvider áp dụng.
 * Đổi màu thương hiệu: sửa colorPrimary tại đây, không override CSS của antd.
 */

import type { ThemeConfig } from 'antd'

export const theme: ThemeConfig = {
  token: {
    // Xanh navy của nút "Đăng nhập" trong Figma Cổng TTDNNVV; giữ trùng --brand-primary trong globals.css.
    colorPrimary: '#0b3d7a',
    borderRadius: 8,
    fontFamily: 'var(--font-sans), system-ui, sans-serif',
  },
}

/**
 * Cỡ chữ ô nhập trên màn cảm ứng (AntdProvider áp dụng khi `(pointer: coarse)`).
 * Phải ≥ 16px: iOS (Safari và app) tự phóng to cả trang khi focus ô có chữ nhỏ hơn,
 * làm lệch bố cục và nội dung đè lên thanh trạng thái.
 */
export const touchInputFontSize = 16
