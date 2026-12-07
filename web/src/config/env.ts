// Environment Variables Helper
// Lưu ý: biến VITE_* được thay giá trị lúc build (cả bundle server lẫn client).
export const env = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  SITE_URL: (import.meta.env.VITE_SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  SITE_NAME: import.meta.env.VITE_SITE_NAME || 'Base Code ReactJS',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  NODE_ENV: import.meta.env.VITE_NODE_ENV || 'development',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
};
