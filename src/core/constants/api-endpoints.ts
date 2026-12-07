/**
 * Mọi đường dẫn API khai báo tại đây, nhóm theo service backend. Không viết URL trực tiếp trong component/service.
 * - Chỉ ghi path, base URL là baseURL của axiosClient (core/services/axios-client.ts).
 * - Path có id: viết thành hàm. Query string: truyền `params` cho api.getList(...), không tự nối chuỗi.
 *
 * @example
 *   api.getList<PagingDto<DonVi>>(API.DANH_MUC.DON_VI.DANH_SACH, { page: 1, size: 20 })
 *   api.getDetail<DonVi>(API.DANH_MUC.DON_VI.CHI_TIET(id))
 */
export const API = {
  AUTH: {
    THONG_TIN_NGUOI_DUNG: '/api/auth/thong-tin-nguoi-dung',
    QUYEN_NGUOI_DUNG: '/api/auth/quyen-nguoi-dung',
  },
  DANH_MUC: {
    DON_VI: {
      DANH_SACH: '/api/danh-muc/don-vi/danh-sach',
      CHI_TIET: (id: string | number) => `/api/danh-muc/don-vi/chi-tiet/${encodeURIComponent(id)}`,
    },
  },
} as const
