# app-select

Select dùng chung dựa trên `ng-zorro-antd/select`, hỗ trợ `ControlValueAccessor`, dùng được với `formControlName` hoặc `[(ngModel)]`.

## Import

```ts
import { AppSelectComponent, SelectOption } from 'src/app/shared/components/app-select/app-select.component'
```

Nếu component cha là standalone, thêm `AppSelectComponent` vào `imports`.

## Cách dùng cơ bản

```html
<app-select
  label="Trạng thái"
  placeholder="Chọn trạng thái"
  [options]="statusOptions"
  formControlName="status">
</app-select>
```

```ts
statusOptions: SelectOption[] = [
  { label: 'Đang xử lý', value: 'processing' },
  { label: 'Hoàn thành', value: 'done' },
]
```

## Required trong modal/form

Dùng `[required]="true"` để hiển thị dấu `*` cạnh label theo Figma.

```html
<app-select
  label="Loại yêu cầu"
  [required]="true"
  placeholder="Chọn loại yêu cầu"
  [options]="requestTypeOptions"
  [(ngModel)]="editRequestType">
</app-select>
```

## Variants

### Default

```html
<app-select
  label="Đơn vị"
  placeholder="Chọn đơn vị"
  [options]="unitOptions"
  [(ngModel)]="selectedUnit">
</app-select>
```

### Icon leading

```html
<app-select
  variant="icon-leading"
  label="Người xử lý"
  placeholder="Chọn người xử lý"
  [options]="userOptions"
  [(ngModel)]="selectedUser">
</app-select>
```

```ts
userOptions: SelectOption[] = [
  { label: 'Nguyễn Văn A', value: 'a', icon: 'icons/user.svg' },
]
```

### Avatar leading

```html
<app-select
  variant="avatar-leading"
  label="Người xử lý"
  placeholder="Chọn người xử lý"
  [options]="assigneeOptions"
  [(ngModel)]="assignee">
</app-select>
```

```ts
assigneeOptions: SelectOption[] = [
  { label: 'Nguyễn Văn A', value: 'a', avatar: 'images/avatar.png' },
  { label: 'Trần Thị B', value: 'b', avatar: 'images/avatar.png', disabled: true },
]
```

### Checkbox / multiple

```html
<app-select
  variant="checkbox"
  [multiple]="true"
  label="Cột hiển thị"
  placeholder="Chọn cột"
  [options]="columnOptions"
  [(ngModel)]="selectedColumns">
</app-select>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Label hiển thị phía trên select. |
| `required` | `boolean` | `false` | Hiển thị dấu `*` cạnh label. |
| `placeholder` | `string` | `'Chọn'` | Placeholder khi chưa chọn. |
| `options` | `SelectOption[]` | `[]` | Danh sách option. |
| `disabled` | `boolean` | `false` | Vô hiệu hóa select. Có thể set qua reactive form. |
| `errorMessage` | `string` | `''` | Error tip cho `nz-form-control`, đồng thời bật trạng thái error. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Kích thước select: 36px, 40px, 44px. |
| `variant` | `'default' \| 'icon-leading' \| 'avatar-leading' \| 'checkbox'` | `'default'` | Kiểu render option trong dropdown. |
| `multiple` | `boolean` | `false` | Bật multi-select. Thường dùng với `variant="checkbox"`. |
| `allowClear` | `boolean` | `true` | Cho phép clear giá trị đã chọn. |
| `showLeadingIcon` | `boolean` | `false` | Hiển thị icon tròn ở đầu trigger nếu cần match variant Figma cũ. |

## Types

```ts
interface SelectOption {
  label: string
  value: unknown
  icon?: string
  avatar?: string
  disabled?: boolean
}
```

## Value binding

Component không khai báo `@Output`. Thay đổi giá trị đi qua `ControlValueAccessor`, nên dùng `formControlName`, `[(ngModel)]`, hoặc lắng nghe `valueChanges` từ form control.

```html
<app-select
  label="Mức độ khẩn cấp"
  [required]="true"
  [options]="urgencyOptions"
  [(ngModel)]="editUrgency">
</app-select>
```

## Ghi chú UI

Dropdown tự đóng khi click ra ngoài select hoặc ngoài overlay. Style trigger, dropdown, required mark, disabled item và multiple chips đang được map theo Figma design system.
