# app-modal-confirm

Modal xác nhận dùng chung, render theo thiết kế Figma và dùng `app-button` cho các nút hành động.

## Cách dùng

```html
<app-modal-confirm
  [isVisible]="isDeleteVisible"
  title="Xác nhận xoá đề nghị"
  messagePrefix="Đồng chí có chắc chắn xoá thông tin Đề nghị "
  [highlightText]="proposalCode"
  messageSuffix=" không?"
  [isLoading]="isDeleting"
  (confirm)="deleteItem()"
  (cancel)="isDeleteVisible = false">
</app-modal-confirm>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `isVisible` | `boolean` | `false` | Điều khiển trạng thái mở modal. |
| `title` | `string` | `'Xác nhận'` | Tiêu đề modal. |
| `content` | `string` | Nội dung xác nhận mặc định | Dùng khi không truyền `messagePrefix/highlightText/messageSuffix`. |
| `messagePrefix` | `string` | `''` | Phần nội dung trước đoạn nhấn mạnh. |
| `highlightText` | `string` | `''` | Đoạn nhấn mạnh màu đỏ, ví dụ mã đề nghị. |
| `messageSuffix` | `string` | `''` | Phần nội dung sau đoạn nhấn mạnh. |
| `cancelText` | `string` | `'Hủy bỏ'` | Text nút hủy. |
| `confirmText` | `string` | `'Xác nhận'` | Text nút xác nhận. |
| `icon` | `string` | `/icons/modal/trash-white.svg` | Icon trong ô đỏ phía trên. |
| `isLoading` | `boolean` | `false` | Disable nút xác nhận khi đang xử lý. |

## Outputs

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `confirm` | `EventEmitter<void>` | Khi bấm nút xác nhận. |
| `cancel` | `EventEmitter<void>` | Khi bấm hủy hoặc đóng modal. |

Component không tự đổi `isVisible` về `false`; component cha cần đóng modal trong handler `confirm` hoặc `cancel`.
