/**
 * Nơi DUY NHẤT đọc biến môi trường của app (giống src/config/env.ts bên web). Code khác import WEB_URL từ đây.
 * Địa chỉ Cổng TTĐT tin tức (web Next.js ở thư mục gốc repo) mà các màn WebView mở.
 *
 * Lấy từ EXPO_PUBLIC_WEB_URL trong mobile/.env (đã commit, mặc định http://localhost:3000):
 * - iOS simulator: localhost là máy đang chạy `npm run dev`, dùng thẳng.
 * - Android emulator: localhost là chính emulator, máy tính nằm ở 10.0.2.2 → tự đổi (bên dưới), nên cả
 *   iOS và Android dùng chung một file .env.
 * - Điện thoại thật: mobile/.env.local (không commit) ghi IP máy trong LAN. Bản phát hành: domain https.
 */
import { Platform } from 'react-native'

const raw = (process.env.EXPO_PUBLIC_WEB_URL || 'http://localhost:3000').replace(/\/+$/, '')

export const WEB_URL = Platform.OS === 'android' ? raw.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/, '//10.0.2.2') : raw
