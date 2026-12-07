# app-textarea

Textarea dùng chung, hỗ trợ `ControlValueAccessor`, dùng được với `formControlName` hoặc `[(ngModel)]`.

## Import

```ts
import { AppTextareaComponent } from 'src/app/shared/components/app-textarea/app-textarea.component'
```

Nếu component cha là standalone, thêm `AppTextareaComponent` vào `imports`.

## Cách dùng

```html
<app-textarea
  label="Nội dung"
  placeholder="Nhập nội dung"
  formControlName="content">
</app-textarea>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Nhãn hiển thị phía trên textarea. |
| `placeholder` | `string` | `''` | Placeholder của textarea. |
| `size` | `'sm' \| 'md'` | `'md'` | Kích thước textarea. |
| `disabled` | `boolean` | `false` | Vô hiệu hóa textarea. Có thể được set qua reactive form. |
| `required` | `boolean` | `false` | Hiển thị dấu bắt buộc ở label. |
| `error` | `boolean` | `false` | Bật trạng thái lỗi. |
| `errorMessage` | `string` | `''` | Nội dung lỗi, chỉ hiện khi `error = true`. |
| `rows` | `number` | `4` | Số dòng textarea. |
| `maxLength` | `number` | `2000` | Gán vào `maxlength`. |

## Outputs

Component không khai báo `@Output`. Thay đổi giá trị đi qua `ControlValueAccessor`, nên dùng `formControlName`, `[(ngModel)]`, hoặc lắng nghe `valueChanges` từ form control.

## Ví dụ

```html
<app-textarea
  label="Ghi chú"
  placeholder="Nhập ghi chú"
  [rows]="6"
  [maxLength]="500"
  [error]="noteControl.invalid && noteControl.touched"
  errorMessage="Vui lòng nhập ghi chú"
  formControlName="note">
</app-textarea>
```
