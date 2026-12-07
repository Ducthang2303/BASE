import { Component, OnInit, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { SharedModule } from '@/app/shared/shared.module'
import { BaseComponent } from '@/app/shared/common/base.component'
import { P } from '@core/constants/permissions.constants'
import { LoaderService } from '@core/services/loader.service'
import {
  NguoiDung,
  NguoiDungForm,
  VAI_TRO_OPTIONS,
} from './ql-nguoi-dung.model'
import { QlNguoiDungService } from './ql-nguoi-dung.service'

@Component({
  selector: 'app-ql-nguoi-dung',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './ql-nguoi-dung.component.html',
  styleUrls: ['./ql-nguoi-dung.component.scss'],
})
export class QlNguoiDungComponent extends BaseComponent implements OnInit {
  private readonly svc = inject(QlNguoiDungService)
  private readonly loader = inject(LoaderService)

  readonly title: string = inject(ActivatedRoute).snapshot.data['title']
  readonly vaiTroOptions = VAI_TRO_OPTIONS
  readonly pageSizeOptions = [10, 20, 50]
  readonly canEdit = this.hasPermission(P.QT_NGUOIDUNG_SUA)
  readonly canDelete = this.hasPermission(P.QT_NGUOIDUNG_XOA)

  // ── Danh sách ──────────────────────────────────────────────────────
  items: NguoiDung[] = []
  totalItems = 0
  pageIndex = 1
  pageSize = 10
  tuKhoa = ''
  vaiTro: string | null = null
  isLoading = false

  // ── Modal thêm/sửa ─────────────────────────────────────────────────
  showModal = false
  isSubmitting = false
  form: NguoiDungForm = this.emptyForm()

  // ── Xoá ────────────────────────────────────────────────────────────
  deletingItem: NguoiDung | null = null
  isDeleting = false

  get isEditMode(): boolean {
    return !!this.form.id
  }

  ngOnInit(): void {
    this.loadList()
  }

  loadList(): void {
    this.isLoading = true
    this.svc
      .getList({
        tuKhoa: this.tuKhoa,
        vaiTro: this.vaiTro,
        page: this.pageIndex,
        size: this.pageSize,
      })
      .subscribe({
        next: (res) => {
          this.isLoading = false
          if (!res.succeeded) {
            this.showResponseError(res)
            return
          }
          this.items = res.data?.items ?? []
          this.totalItems = res.data?.meta?.count ?? 0
        },
        error: () => {
          this.isLoading = false
        },
      })
  }

  onSearch(): void {
    this.pageIndex = 1
    this.loadList()
  }

  resetFilter(): void {
    this.tuKhoa = ''
    this.vaiTro = null
    this.onSearch()
  }

  goToPage(page: number): void {
    this.pageIndex = page
    this.loadList()
  }

  setPageSize(size: number): void {
    this.pageSize = size
    this.onSearch()
  }

  getVaiTroLabel(value: string): string {
    return this.vaiTroOptions.find((o) => o.value === value)?.label ?? value
  }

  // ── Thêm/sửa ───────────────────────────────────────────────────────
  openCreate(): void {
    this.form = this.emptyForm()
    this.errorMessages = {}
    this.showModal = true
  }

  openEdit(item: NguoiDung): void {
    this.form = { ...item }
    this.errorMessages = {}
    this.showModal = true
  }

  closeModal(): void {
    this.showModal = false
  }

  onSubmit(): void {
    if (!this.validateForm()) return
    this.isSubmitting = true
    this.loader.show()
    this.svc.saveOrUpdate(this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false
        this.loader.hide()
        if (!res.succeeded) {
          this.showResponseError(res)
          return
        }
        this.showSuccess(
          this.isEditMode ? 'Cập nhật thành công' : 'Thêm mới thành công'
        )
        this.showModal = false
        this.loadList()
      },
      error: () => {
        this.isSubmitting = false
        this.loader.hide()
      },
    })
  }

  // ── Xoá ────────────────────────────────────────────────────────────
  openDelete(item: NguoiDung): void {
    this.deletingItem = item
  }

  closeDelete(): void {
    this.deletingItem = null
  }

  onConfirmDelete(): void {
    if (!this.deletingItem) return
    this.isDeleting = true
    this.svc.delete(this.deletingItem.id).subscribe({
      next: (res) => {
        this.isDeleting = false
        if (!res.succeeded) {
          this.showResponseError(res)
          return
        }
        this.showSuccess('Xoá thành công')
        this.deletingItem = null
        this.loadList()
      },
      error: () => {
        this.isDeleting = false
      },
    })
  }

  clearError(field: string): void {
    delete this.errorMessages[field]
  }

  private validateForm(): boolean {
    this.errorMessages = {}
    if (!this.form.tenDangNhap.trim())
      this.errorMessages['tenDangNhap'] = 'Vui lòng nhập tên đăng nhập'
    if (!this.form.hoTen.trim())
      this.errorMessages['hoTen'] = 'Vui lòng nhập họ tên'
    if (!this.form.vaiTro)
      this.errorMessages['vaiTro'] = 'Vui lòng chọn vai trò'
    return Object.keys(this.errorMessages).length === 0
  }

  private emptyForm(): NguoiDungForm {
    return { id: null, tenDangNhap: '', hoTen: '', vaiTro: null, ghiChu: '' }
  }
}
