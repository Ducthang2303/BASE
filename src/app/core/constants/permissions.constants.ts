// ── Mã quyền toàn hệ thống — lấy từ API AUTH.QUYEN_NGUOI_DUNG ─────────────────
// Lưu vào USER_PERMISSION (localStorage) sau khi đăng nhập.
// Pattern: {MODULE}_{HANH_DONG}. Thêm mã mới theo từng module tại đây.
export const P = {
  // ── Quản trị hệ thống › Người dùng ─────────────────────────────────────────
  QT_NGUOIDUNG_XEMDS: 'QT_NGUOIDUNG_XEMDS', // Xem danh sách
  QT_NGUOIDUNG_SUA: 'QT_NGUOIDUNG_SUA', // Thêm mới / cập nhật
  QT_NGUOIDUNG_XOA: 'QT_NGUOIDUNG_XOA', // Xoá
} as const

export type PermissionCode = (typeof P)[keyof typeof P]
