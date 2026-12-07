/**
 * Theme antd toàn app (màu chủ đạo, bo góc, font). Được ConfigProvider trong AntdProvider áp dụng.
 * Đổi màu thương hiệu: sửa colorPrimary tại đây, không override CSS của antd.
 */

import type { ThemeConfig } from 'antd'

export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#ff1616',
    borderRadius: 8,
    fontFamily: 'var(--font-sans), system-ui, sans-serif',
  },
}
