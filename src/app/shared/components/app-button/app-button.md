# app-button

Button dùng chung, render ra thẻ `button` thật. Toàn bộ style từ `src/styles/_buttons.scss` đã được đưa vào `app-button.component.scss`, nên component có thể tự sinh class theo từng loại button.

## Import

```ts
import { AppButtonComponent } from 'src/app/shared/components/app-button/app-button.component'
```

Nếu component cha là standalone, thêm `AppButtonComponent` vào `imports`. Nếu dùng qua `SharedModule` thì component đã được export sẵn.

## Dùng theo type/variant mới

Regular button:

```html
<app-button label="Lưu"></app-button>
<app-button variant="primary-outline" label="Gửi dữ liệu"></app-button>
<app-button variant="secondary" label="Hủy"></app-button>
<app-button variant="secondary-outline" label="Đóng"></app-button>
<app-button variant="text" label="Xem thêm"></app-button>
```

Size và full width:

```html
<app-button size="sm" label="Small"></app-button>
<app-button label="Medium"></app-button>
<app-button size="lg" label="Large"></app-button>
<app-button size="xl" [block]="true" label="Full width"></app-button>
```

Icon-only button:

```html
<app-button
  buttonType="icon"
  variant="ghost"
  leadingIcon="/icons/<ten-icon>.svg"
  ariaLabel="Chọn ngày">
</app-button>
```

Button group item:

```html
<div class="btn-group">
  <app-button buttonType="group" label="Ngày" [selected]="true"></app-button>
  <app-button buttonType="group" label="Tuần"></app-button>
  <app-button buttonType="group" label="Tháng"></app-button>
</div>
```

Selection button:

```html
<app-button buttonType="selection" variant="secondary">
  <span class="btn-selection-icon">
    <img src="/icons/<ten-icon>.svg" alt="" />
  </span>
  <span class="btn-selection-content">
    <span class="btn-selection-title">Lịch công tác</span>
    <span class="btn-selection-desc">Xem và lọc theo thời gian</span>
  </span>
  <span class="btn-selection-arrow">
    <img src="/icons/common/page-next.svg" alt="" />
  </span>
</app-button>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Native button type. |
| `buttonType` | `'regular' \| 'icon' \| 'group' \| 'selection'` | `'regular'` | Nhóm style button. |
| `variant` | `'primary' \| 'primary-outline' \| 'secondary' \| 'secondary-outline' \| 'text' \| 'tertiary' \| 'ghost' \| 'no-padding'` | `'primary'` | Component tự map variant hợp lệ cho từng `buttonType`. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Size của button. |
| `block` | `boolean` | `false` | Thêm style full width cho regular button. |
| `circle` | `boolean` | `false` | Bo tròn icon button. |
| `selected` | `boolean` | `false` | Active state cho group item. |
| `iconOnly` | `boolean` | `false` | Padding icon-only cho group item. |
| `disabled` | `boolean` | `false` | Vô hiệu hóa button. |
| `label` | `string` | `''` | Text hiển thị trong button. Có thể dùng `ng-content` thay thế. |
| `ariaLabel` | `string` | `''` | Nhãn accessibility, nên truyền khi button chỉ có icon. |
| `leadingIcon` | `string` | `''` | Path icon bên trái. |
| `trailingIcon` | `string` | `''` | Path icon bên phải. |
| `iconAlt` | `string` | `''` | Alt text cho icon. Thường để rỗng nếu icon chỉ trang trí. |
| `class` | `string` | `''` | Nếu truyền, component dùng class thủ công thay cho preset. |
| `buttonClass` | `string` | `''` | Cách truyền class thủ công thay thế cho `class`. |

## Tương thích class cũ

Các usage cũ vẫn chạy được:

```html
<app-button class="btn btn-primary btn-sm" label="Lưu"></app-button>
<app-button buttonClass="btn-icon btn-icon-primary" leadingIcon="/icons/<ten-icon>.svg" ariaLabel="Chọn ngày"></app-button>
```

## Output

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `buttonClick` | `EventEmitter<MouseEvent>` | Khi click button và `disabled = false`. |
