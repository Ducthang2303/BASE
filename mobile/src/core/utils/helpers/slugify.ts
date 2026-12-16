/**
 * Xử lý chuỗi tiếng Việt:
 * Bản chép từ web (src/core/utils/helpers/slugify.ts); sửa một bên thì sửa cả hai.
 * - normalizeText: bỏ dấu + chữ thường, dùng cho tìm kiếm không dấu (lọc danh sách doanh nghiệp).
 * - slugify: tạo URL "khong-dau-gach-ngang" cho slug trang.
 */

/** "Đường Hà Nội" -> "duong ha noi": bỏ dấu tiếng Việt, chữ thường. Dùng cho tìm kiếm không dấu. */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

/** "Đường đi Hà Nội" -> "duong-di-ha-noi" */
export function slugify(input: string): string {
  return normalizeText(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
