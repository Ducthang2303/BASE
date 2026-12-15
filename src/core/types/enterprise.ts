/** Kiểu doanh nghiệp nhỏ và vừa, dùng cho enterprises.ts và trang hồ sơ doanh nghiệp. */

export type Enterprise = {
  id: string
  name: string
  /** Hai chữ viết tắt và màu nền ô logo (chưa có logo thật). */
  initials: string
  color: string
  province: string
  district: string
  industry: string
  type: string
  /** `YYYY-MM-DD`, cho sắp xếp "Mới cập nhật". */
  updatedAt: string
}
