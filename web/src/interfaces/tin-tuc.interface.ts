export interface TinTuc {
  id: number;
  slug: string;
  tieuDe: string;
  moTa: string;
  noiDung: string[];
  anhDaiDien: string;
  ngayDang: string; // ISO 8601
  ngayCapNhat: string; // ISO 8601
  tacGia: string;
}
