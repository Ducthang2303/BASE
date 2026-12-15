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
    // Nền mục đang chọn (dải ngày đã chọn của DatePicker, dòng đã chọn của Select): antd tự sinh từ colorPrimary navy
    // ra xám (#a9b4ba) trông xỉn; đặt tông xanh nhạt thương hiệu (user 15/12).
    controlItemBgActive: '#dceafa',
    controlItemBgActiveHover: '#cce0f6',
  },
  components: {
    // Dải ngày đã chọn / đang rê chuột của RangePicker: xanh nhạt, viền nét đứt xanh; ngày đầu/cuối vẫn nền colorPrimary.
    DatePicker: {
      cellActiveWithRangeBg: '#e3eefb',
      cellHoverWithRangeBg: '#d3e5f8',
      cellHoverBg: '#eef5fc',
      cellRangeBorderColor: '#7fb0df',
    },
    // Figma: nút không có bóng đổ; antd mặc định thêm bóng 0 2px 0 dưới nút (primary / default / danger, và màu preset
    // green / orange / cyan mà AppButton dùng cho success / warning / info).
    // `<màu>ShadowColor` là token nội bộ antd (chưa có trong kiểu ComponentToken) nhưng vẫn được nhận lúc chạy.
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
      ...({ greenShadowColor: 'none', orangeShadowColor: 'none', cyanShadowColor: 'none' } as object),
    },
  },
}

/**
 * Cỡ chữ ô nhập trên màn cảm ứng (AntdProvider áp dụng khi `(pointer: coarse)`).
 * Phải ≥ 16px: iOS (Safari và app) tự phóng to cả trang khi focus ô có chữ nhỏ hơn,
 * làm lệch bố cục và nội dung đè lên thanh trạng thái.
 */
export const touchInputFontSize = 16
