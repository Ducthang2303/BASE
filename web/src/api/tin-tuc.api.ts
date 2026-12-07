import type { TinTuc } from '@/interfaces/tin-tuc.interface';
import { DS_TIN_TUC_MAU } from '@/shared/mock/tin-tuc';

// ponytail: đang trả dữ liệu mẫu. Khi có backend, thay thân hàm bằng apiGet, ví dụ:
//   const response = await apiGet(API_ENDPOINTS.TIN_TUC.DANH_SACH);
//   return response.data;
export const getDanhSachTinTuc = async (): Promise<TinTuc[]> => DS_TIN_TUC_MAU;

// Trả null khi không tìm thấy để loader quyết định trả 404
export const getChiTietTinTuc = async (slug: string): Promise<TinTuc | null> =>
  DS_TIN_TUC_MAU.find((item) => item.slug === slug) ?? null;
