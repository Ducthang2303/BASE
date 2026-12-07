/**
 * Hằng số HTTP dùng cho axiosClient (core/services/axios-client.ts), theo mẫu api/constants.ts bên NKT portal-ui.
 * - HTTP_STATUS: mã status backend trả về, dùng trong handleError để phân loại lỗi.
 * - REQUEST_TIMEOUT: thời gian chờ tối đa mỗi request.
 * - ERROR_MESSAGES: câu thông báo lỗi tiếng Việt khi backend không gửi message.
 */

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const

/** 30 giây: tránh request treo mãi giữ overlay loading. Báo cáo nặng: truyền { timeout } riêng khi gọi. */
export const REQUEST_TIMEOUT = 30_000

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Lỗi kết nối mạng',
  TIMEOUT_ERROR: 'Yêu cầu quá thời gian chờ',
  BAD_REQUEST: 'Dữ liệu không hợp lệ',
  UNAUTHORIZED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  FORBIDDEN: 'Bạn không có quyền truy cập tài nguyên này.',
  NOT_FOUND: 'Không tìm thấy dữ liệu',
  SERVER_ERROR: 'Lỗi máy chủ nội bộ',
  UNKNOWN_ERROR: 'Lỗi không xác định',
} as const
