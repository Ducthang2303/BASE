import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'src',
  ssr: true,
  // Trang tĩnh: sinh HTML lúc build. Trang chi tiết tin (/tin-tuc/:slug) chạy SSR.
  prerender: ['/', '/gioi-thieu', '/tin-tuc'],
} satisfies Config;
