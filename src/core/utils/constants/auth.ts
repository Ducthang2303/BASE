/**
 * Hằng số xác thực: tên key lưu trữ và đường dẫn trang đăng nhập.
 * Token lưu ở cookie (không phải localStorage) để proxy.ts đọc được khi chặn route phía server.
 */

export const TOKEN_KEY = 'APP_TOKEN_KEY'
export const USER_KEY = 'APP_USER_KEY'
// Tên đăng nhập đã nhớ: logout phải giữ lại key này.
export const REMEMBER_USERNAME_KEY = 'APP_REMEMBER_USERNAME'

export const LOGIN_PATH = '/login'
