/** Cấu hình runtime đọc từ /config.json — đổi theo môi trường không cần build lại. */
export interface AppConfig {
  /** Địa chỉ gateway; trình duyệt chỉ gọi API qua đây. */
  apiBaseUrl: string;
  keycloak: { url: string; realm: string; clientId: string };
}

export let config: AppConfig;

export async function loadConfig(): Promise<AppConfig> {
  const response = await fetch('/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Không tải được /config.json (${response.status})`);
  config = await response.json();
  return config;
}
