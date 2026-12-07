// API Constants
export const API_ENDPOINTS = {
  TIN_TUC: {
    DANH_SACH: '/api/tin-tuc/danh-sach',
    CHI_TIET: '/api/tin-tuc/chi-tiet',
  },
};

export const REQUEST_TIMEOUT = 30000;

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Không thể kết nối tới máy chủ',
  TIMEOUT_ERROR: 'Yêu cầu quá thời gian chờ',
  UNAUTHORIZED: 'Phiên đăng nhập không hợp lệ',
  FORBIDDEN: 'Bạn không có quyền truy cập tài nguyên này',
  NOT_FOUND: 'Không tìm thấy dữ liệu',
  SERVER_ERROR: 'Lỗi máy chủ',
  UNKNOWN_ERROR: 'Có lỗi xảy ra',
};
