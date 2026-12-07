export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResult {
  token: string
}

export interface NguoiDungInfo {
  id: number
  hoTen: string
  tenDangNhap: string
  vaiTro: string
}
