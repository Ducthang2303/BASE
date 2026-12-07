# app-input-date

Date input dùng chung dựa trên `ng-zorro-antd/date-picker`, hỗ trợ `ControlValueAccessor`, dùng được với `formControlName` hoặc `[(ngModel)]`.

## Import

```ts
import { AppInputDateComponent } from 'src/app/shared/components/app-input-date/app-input-date.component'
```

Nếu component cha là standalone, thêm `AppInputDateComponent` vào `imports`.

## Cách dùng cơ bản

```html
<app-input-date
  label="Ngày ban hành"
  formControlName="issuedDate">
</app-input-date>
```

```html
<app-input-date
  label="Khoảng thời gian"
  type="daterangepicker"
  [placeholder]="['Từ ngày', 'Đến ngày']"
  [(ngModel)]="dateRange">
</app-input-date>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Nhãn hiển thị phía trên input. |
| `placeholder` | `string \| [string, string]` | `'DD/MM/YYYY'` | Dùng chuỗi cho picker đơn, tuple cho range. |
| `type` | `AppInputDateType` | `'datepicker'` | Kiểu date picker. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Kích thước input. |
| `disabled` | `boolean` | `false` | Vô hiệu hóa input. Có thể được set qua reactive form. |
| `required` | `boolean` | `false` | Hiển thị dấu bắt buộc ở label. |
| `error` | `boolean` | `false` | Bật trạng thái lỗi. |
| `errorMessage` | `string` | `''` | Nội dung lỗi, chỉ hiện khi `error = true`. |
| `format` | `string` | `'dd/MM/yyyy'` | Format hiển thị của ng-zorro picker. |
| `dropdownClassName` | `string` | `'app-date-picker-dropdown'` | Class gắn vào dropdown date picker. |

## Types

```ts
type AppInputDateType = 'datepicker' | 'daterangepicker' | 'monthpicker' | 'yearpicker' | 'yearrangepicker'
```

Giá trị model nhận vào có thể là `string`, `Date`, `Date[]` hoặc `null`.

Giá trị emit ra luôn là `string`:

| Type | Format emit |
| --- | --- |
| `datepicker` | `dd/MM/yyyy` |
| `daterangepicker` | `dd/MM/yyyy - dd/MM/yyyy` |
| `monthpicker` | `MM/yyyy` |
| `yearpicker` | `yyyy` |
| `yearrangepicker` | `yyyy - yyyy` |

## Outputs

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `valueChange` | `EventEmitter<string>` | Khi người dùng chọn ngày/tháng/năm/khoảng ngày. |

## Ví dụ

```html
<app-input-date
  label="Tháng"
  type="monthpicker"
  format="MM/yyyy"
  formControlName="month">
</app-input-date>
```

```html
<app-input-date
  label="Năm"
  type="yearpicker"
  format="yyyy"
  [(ngModel)]="year"
  (valueChange)="onYearChange($event)">
</app-input-date>
```

```html
<app-input-date
  label="Khoảng năm"
  type="yearrangepicker"
  [placeholder]="['Từ năm', 'Đến năm']"
  [(ngModel)]="yearRange">
</app-input-date>
```

