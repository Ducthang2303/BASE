import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Cổng 5176 cố định: Keycloak (redirect URI) và CORS của gateway đã khai báo cổng này.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5176, strictPort: true },
  preview: { port: 5176, strictPort: true },
});
