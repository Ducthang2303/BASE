/**
 * Màu và kích thước dùng trong code TypeScript (icon, StyleSheet, tham số thư viện) - giống src/styles/theme.ts
 * bên web. Trong giao diện viết bằng className (NativeWind), dùng token cùng tên khai báo ở src/styles/global.css
 * (vd `bg-brand`, `text-ink`). Màu khớp biến --brand-* trong src/styles/globals.css của web: đổi một bên thì đổi cả hai.
 */
export const colors = {
  /** --brand-primary / navy: header, nút chính, chữ nhấn. */
  primary: '#0b3d7a',
  /** --brand-ink: tiêu đề đậm. */
  ink: '#082f64',
  /** --brand-text: chữ thường. */
  text: '#142d49',
  /** --brand-muted: chữ phụ. */
  muted: '#536879',
  /** --brand-border. */
  border: '#cbddec',
  /** Nền trang trên điện thoại (web: body ở khổ ≤ 860px). */
  background: '#f5f8fb',
  /** --brand-red: vạch tiêu đề khối, nút nhấn mạnh, huy hiệu. */
  red: '#e01a33',
  white: '#ffffff',
}

/** Dải màu header (web: --brand-menu). Dùng cho expo-linear-gradient. */
export const headerGradient = ['#0c6cbf', '#0b539b', '#0b3871', '#0a2a5d'] as const
