// Mọi URL API khai báo tại đây — không hardcode URL trong service/component
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    THONG_TIN_NGUOI_DUNG: '/api/auth/thong-tin-nguoi-dung',
    QUYEN_NGUOI_DUNG: '/api/auth/quyen-nguoi-dung',
  },
  QUAN_TRI: {
    NGUOI_DUNG: {
      TIM_KIEM: '/api/quan-tri/nguoi-dung/tim-kiem',
      CHI_TIET: '/api/quan-tri/nguoi-dung/chi-tiet',
      THEM_MOI_CAP_NHAT: '/api/quan-tri/nguoi-dung/them-moi-cap-nhat',
      XOA: '/api/quan-tri/nguoi-dung/xoa',
    },
  },
} as const
