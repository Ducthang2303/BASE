/**
 * Chuyển chuỗi tiếng Việt thành slug: "Đường Lê Lợi" → "duong-le-loi".
 * NFD tách dấu khỏi chữ; đ/Đ không có dạng tách nên thay riêng.
 */
export const slugify = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default slugify;
