# app-modal

Modal khung dùng chung cho các màn hình cần popup. Component chỉ quản lý phần vỏ modal gồm header, body slot, footer slot và các nút hành động mặc định; nội dung nghiệp vụ của từng trang phải được truyền từ component cha.

## Cách dùng cơ bản

Truyền `ng-template #modalBody` để render nội dung trong body.

```html
<app-modal
  [isVisible]="isVisible"
  title="Thông tin chi tiết"
  [showDraftButton]="false"
  submitText="Lưu"
  (cancel)="isVisible = false"
  (submitModal)="save()"
>
  <ng-template #modalBody>
    <form class="custom-form">
      <app-input
        label="Tên"
        placeholder="Nhập tên"
        [(ngModel)]="form.name"
        name="name">
      </app-input>
    </form>
  </ng-template>
</app-modal>
```

## Ví dụ form yêu cầu bổ sung

Các field nghiệp vụ nằm ở trang sử dụng, không khai báo trong `app-modal`.

```html
<app-modal
  [isVisible]="isEditModalVisible"
  title="Yêu cầu bổ sung thông tin"
  submitText="Gửi duyệt"
  (cancel)="closeEditModal()"
  (saveDraft)="saveDraft()"
  (submitModal)="submitEdit()"
>
  <ng-template #modalBody>
    <div class="app-modal-grid">
      <label class="app-modal-field">
        <span class="field-label">Loại yêu cầu <strong>*</strong></span>
        <span class="field-control field-select">
          <input type="text" placeholder="Chọn loại yêu cầu" [(ngModel)]="requestType" readonly />
          <img src="/icons/modal/arrow-down.svg" alt="" />
        </span>
      </label>

      <app-textarea
        class="app-modal-field app-modal-field-wide app-modal-textarea"
        label="Nội dung bổ sung"
        placeholder="Nhập nội dung bổ sung"
        [rows]="3"
        [(ngModel)]="content">
      </app-textarea>
    </div>
  </ng-template>
</app-modal>
```

## Cách dùng footer tùy biến

Truyền `ng-template #modalFooter` khi trang cần bộ nút riêng. Khi truyền footer custom, trang tự xử lý sự kiện click trong template đó.

```html
<app-modal
  [isVisible]="isVisible"
  title="Phân công xử lý"
  (cancel)="isVisible = false"
>
  <ng-template #modalBody>
    Nội dung phân công
  </ng-template>

  <ng-template #modalFooter>
    <app-button
      type="button"
      variant="secondary"
      label="Đóng"
      (buttonClick)="isVisible = false">
    </app-button>
    <app-button
      type="button"
      variant="primary"
      label="Phân công"
      (buttonClick)="assign()">
    </app-button>
  </ng-template>
</app-modal>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `isVisible` | `boolean` | `false` | Điều khiển trạng thái mở modal. |
| `title` | `string` | `''` | Tiêu đề modal. |
| `cancelText` | `string` | `'Hủy bỏ'` | Text nút hủy. |
| `draftText` | `string` | `'Lưu nháp'` | Text nút lưu nháp. |
| `submitText` | `string` | `'Xác nhận'` | Text nút hành động chính. |
| `isLoading` | `boolean` | `false` | Disable nút lưu nháp và submit khi đang xử lý. |
| `width` | `string \| number` | `960` | Truyền vào `nzWidth`. |
| `closable` | `boolean` | `false` | Bật/tắt nút đóng mặc định của `nz-modal`. |
| `maskClosable` | `boolean` | `false` | Cho phép đóng modal khi click mask. |
| `centered` | `boolean` | `true` | Căn giữa modal. |
| `modalClassName` | `string` | `'app-form-modal'` | Class truyền vào `nzClassName`. |
| `bodyClass` | `string` | `''` | Class bổ sung cho body. |
| `footerClass` | `string` | `''` | Class bổ sung cho footer. |
| `showHeader` | `boolean` | `true` | Hiển thị header. |
| `showFooter` | `boolean` | `true` | Hiển thị footer. |
| `showCancelButton` | `boolean` | `true` | Hiển thị nút hủy trong footer mặc định. |
| `showDraftButton` | `boolean` | `true` | Hiển thị nút lưu nháp trong footer mặc định. |
| `showSubmitButton` | `boolean` | `true` | Hiển thị nút submit trong footer mặc định. |
| `closeOnCancel` | `boolean` | `false` | Nếu `true`, component tự emit `isVisibleChange(false)` khi cancel. |

## Outputs

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `isVisibleChange` | `EventEmitter<boolean>` | Khi `closeOnCancel = true` và người dùng cancel. |
| `cancel` | `EventEmitter<void>` | Khi bấm nút đóng hoặc nút hủy. |
| `saveDraft` | `EventEmitter<void>` | Khi bấm nút lưu nháp trong footer mặc định. |
| `submitModal` | `EventEmitter<void>` | Khi bấm nút submit trong footer mặc định. |

## Slots

| Template | Ghi chú |
| --- | --- |
| `#modalBody` | Nội dung body của modal. |
| `#modalFooter` | Thay thế toàn bộ footer mặc định. |

Component không tự đóng modal sau `cancel`, `saveDraft` hoặc `submitModal`; component cha nên cập nhật `isVisible` trong handler. Nếu muốn dùng two-way binding `[(isVisible)]` cho thao tác cancel, bật thêm `closeOnCancel`.
