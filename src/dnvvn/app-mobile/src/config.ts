/**
 * Địa chỉ theo môi trường (dev / thử nghiệm / triển khai), đọc từ biến EXPO_PUBLIC_* lúc build:
 * file .env khi chạy dev (chép từ .env.example), env của profile EAS khi build phát hành.
 * Thiếu biến thì dừng ngay thay vì âm thầm gọi nhầm máy chủ.
 */
function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Thiếu biến môi trường ${name} (xem .env.example).`);
  return value;
}

export const config = {
  /** Gateway chỉ dành cho các API P1. */
  apiBaseUrl: required('EXPO_PUBLIC_API_BASE_URL', process.env.EXPO_PUBLIC_API_BASE_URL),
  /** P4 được gọi thẳng, đúng ranh giới gateway trong sơ đồ vùng. */
  htxApiBaseUrl: required('EXPO_PUBLIC_HTX_API_BASE_URL', process.env.EXPO_PUBLIC_HTX_API_BASE_URL),
  keycloakUrl: required('EXPO_PUBLIC_KEYCLOAK_URL', process.env.EXPO_PUBLIC_KEYCLOAK_URL),
  realm: 'aed',
  clientId: 'aed-mobile',
};
