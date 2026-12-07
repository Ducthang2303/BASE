# app-input

Input dùng chung, hỗ trợ `ControlValueAccessor`, dùng được với `formControlName` hoặc `[(ngModel)]`.

## Import

```ts
import { AppInputComponent } from 'src/app/shared/components/app-input/app-input.component'
```

Nếu component cha là standalone, thêm `AppInputComponent` vào `imports`.

## Cách dùng cơ bản

```html
<app-input
  label="Tên"
  placeholder="Nhập tên"
  formControlName="name">
</app-input>
```

```html
<app-input
  label="Email"
  type="email"
  [(ngModel)]="email">
</app-input>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Nhãn hiển thị phía trên input. |
| `placeholder` | `string` | `''` | Placeholder của input. |
| `type` | `AppInputType` | `'text'` | Kiểu input. Xem danh sách bên dưới. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Kích thước input. |
| `disabled` | `boolean` | `false` | Vô hiệu hóa input. Có thể được set qua reactive form. |
| `required` | `boolean` | `false` | Hiển thị dấu bắt buộc ở label. |
| `error` | `boolean` | `false` | Bật trạng thái lỗi. |
| `errorMessage` | `string` | `''` | Nội dung lỗi, chỉ hiện khi `error = true`. |
| `leadingIcon` | `string` | `''` | Path icon ở đầu input. |
| `maxLength` | `number` | `255` | Gán vào `maxlength`. |
| `prefix` | `string` | `'http://'` | Chỉ dùng khi `type="link"`. |
| `unit` | `string` | `'cm'` | Giá trị đơn vị hiện tại, dùng khi `type="unit"`. |
| `unitOptions` | `string[]` | `[]` | Danh sách đơn vị chọn được. |
| `currency` | `string` | `'VND'` | Tiền tệ hiện tại, dùng khi `type="money"`. |
| `currencyOptions` | `string[]` | `[]` | Danh sách tiền tệ chọn được. |
| `country` | `string` | `'VN'` | Mã quốc gia, dùng khi `type="phone"`. |
| `dialCode` | `string` | `'+84'` | Mã điện thoại, dùng khi `type="phone"`. |
| `countryOptions` | `CountryCode[]` | `[]` | Danh sách quốc gia chọn được. |
| `actionLabel` | `string` | `'Sao chép'` | Text nút suffix, dùng khi `type="action"`. |
| `actionIcon` | `string` | `''` | Icon nút suffix, dùng khi `type="action"`. |
| `toggleIcon` | `string` | `'/images/login/eye-off.svg'` | Icon nút hiện/ẩn mật khẩu, dùng khi `type="password"`. |
| `autocomplete` | `string` | `'off'` | Gán vào `autocomplete` của input (vd `'username'`, `'current-password'`). |

`type="password"` tự có nút hiện/ẩn mật khẩu (toggle `type` giữa `password`/`text` nội bộ trong component) — không cần tự viết nút toggle ở component cha.

## Types

```ts
type AppInputType =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'
  | 'link'
  | 'money'
  | 'phone'
  | 'unit'
  | 'action'

interface CountryCode {
  code: string
  dialCode: string
  flag?: string
}
```

## Outputs

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `unitChange` | `EventEmitter<string>` | Khi chọn đơn vị trong `type="unit"`. |
| `currencyChange` | `EventEmitter<string>` | Khi chọn tiền tệ trong `type="money"`. |
| `countryChange` | `EventEmitter<CountryCode>` | Khi chọn quốc gia trong `type="phone"`. |
| `action` | `EventEmitter<string>` | Khi bấm nút action, emit giá trị input hiện tại. |

## Ví dụ nâng cao

```html
<app-input
  label="Số tiền"
  type="money"
  formControlName="amount"
  [currencyOptions]="['VND', 'USD']"
  [currency]="currency"
  (currencyChange)="currency = $event">
</app-input>
```

```html
<app-input
  label="Số điện thoại"
  type="phone"
  formControlName="phone"
  [countryOptions]="countries"
  (countryChange)="onCountryChange($event)">
</app-input>
```

```html
<app-input
  label="Mã"
  type="action"
  [(ngModel)]="code"
  actionLabel="Sao chép"
  actionIcon="/icons/common/copy.svg"
  (action)="copyCode($event)">
</app-input>
```

