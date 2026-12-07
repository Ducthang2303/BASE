import { Injectable, inject } from '@angular/core'
import { Observable, delay, of } from 'rxjs'
import { environment } from '@environment/environment'
import { API_ENDPOINTS } from '@core/constants/api-endpoints.constants'
import { BaseResponse, PagingDto } from '@core/models/BaseResponse.model'
import { GenericEndpointService } from '@core/services/generic.service'
import { mockFail, mockOk } from '@core/utils/mock/mock-data'
import {
  NguoiDung,
  NguoiDungForm,
  NguoiDungSearch,
} from './ql-nguoi-dung.model'

const API = API_ENDPOINTS.QUAN_TRI.NGUOI_DUNG
const MOCK_DELAY_MS = 300

@Injectable({ providedIn: 'root' })
export class QlNguoiDungService {
  private readonly api = inject(GenericEndpointService)

  // Dữ liệu mẫu (useMock) — giữ trong bộ nhớ, mất khi tải lại trang
  private mockRows: NguoiDung[] = Array.from({ length: 23 }, (_, i) => ({
    id: String(i + 1),
    tenDangNhap: i === 0 ? 'admin' : `user${i}`,
    hoTen: i === 0 ? 'Quản trị viên' : `Người dùng mẫu ${i}`,
    vaiTro: i === 0 ? 'admin' : 'user',
    ghiChu: '',
  }))

  getList(
    search: NguoiDungSearch
  ): Observable<BaseResponse<PagingDto<NguoiDung>>> {
    if (environment.useMock)
      return of(mockOk(this.mockSearch(search))).pipe(delay(MOCK_DELAY_MS))
    return this.api.getList<PagingDto<NguoiDung>>(API.TIM_KIEM, {
      TuKhoa: search.tuKhoa,
      VaiTro: search.vaiTro,
      Page: search.page,
      Size: search.size,
    })
  }

  saveOrUpdate(
    form: NguoiDungForm
  ): Observable<BaseResponse<NguoiDung | null>> {
    if (environment.useMock)
      return of(this.mockSave(form)).pipe(delay(MOCK_DELAY_MS))
    return this.api.saveOrUpdate<NguoiDung | null>(API.THEM_MOI_CAP_NHAT, form)
  }

  delete(id: string): Observable<BaseResponse<boolean>> {
    if (environment.useMock) {
      this.mockRows = this.mockRows.filter((r) => r.id !== id)
      return of(mockOk(true)).pipe(delay(MOCK_DELAY_MS))
    }
    return this.api.delete<boolean>(API.XOA, { id })
  }

  private mockSearch(search: NguoiDungSearch): PagingDto<NguoiDung> {
    const kw = search.tuKhoa.trim().toLowerCase()
    const rows = this.mockRows.filter(
      (r) =>
        (!kw ||
          r.tenDangNhap.toLowerCase().includes(kw) ||
          r.hoTen.toLowerCase().includes(kw)) &&
        (!search.vaiTro || r.vaiTro === search.vaiTro)
    )
    const start = (search.page - 1) * search.size
    return {
      items: rows.slice(start, start + search.size),
      meta: { page: search.page, size: search.size, count: rows.length },
    }
  }

  // Trùng tên đăng nhập → succeeded = false, để minh hoạ nhánh xử lý lỗi nghiệp vụ
  private mockSave(form: NguoiDungForm): BaseResponse<NguoiDung | null> {
    const duplicated = this.mockRows.some(
      (r) => r.tenDangNhap === form.tenDangNhap && r.id !== form.id
    )
    if (duplicated) return mockFail('Tên đăng nhập đã tồn tại', null)
    const row: NguoiDung = {
      id: form.id ?? String(Date.now()),
      tenDangNhap: form.tenDangNhap,
      hoTen: form.hoTen,
      vaiTro: form.vaiTro ?? '',
      ghiChu: form.ghiChu,
    }
    this.mockRows = form.id
      ? this.mockRows.map((r) => (r.id === form.id ? row : r))
      : [row, ...this.mockRows]
    return mockOk(row)
  }
}
