export interface NguoiDung {
  id: string
  tenDangNhap: string
  hoTen: string
  vaiTro: string
  ghiChu: string
}

export interface NguoiDungSearch {
  tuKhoa: string
  vaiTro: string | null
  page: number
  size: number
}

export interface NguoiDungForm {
  id: string | null
  tenDangNhap: string
  hoTen: string
  vaiTro: string | null
  ghiChu: string
}

export const VAI_TRO_OPTIONS = [
  { label: 'Quản trị viên', value: 'admin' },
  { label: 'Người dùng', value: 'user' },
]
