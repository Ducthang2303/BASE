# app-search

Ô tìm kiếm dùng chung dựa trên `nz-input`, có icon search ở suffix. Component này không implement `ControlValueAccessor`; dùng `value` + `valueChange` hoặc bắt sự kiện `search`.

## Import

```ts
import { AppSearchComponent } from 'src/app/shared/components/app-search/app-search.component'
```

Nếu component cha là standalone, thêm `AppSearchComponent` vào `imports`.

## Cách dùng

```html
<app-search
  placeholder="Tìm kiếm hồ sơ"
  [(value)]="keyword"
  (search)="onSearch($event)">
</app-search>
```

## Inputs

| Input | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Tìm kiếm...'` | Placeholder của ô tìm kiếm. |
| `value` | `string` | `''` | Giá trị hiện tại. Dùng được với `[(value)]`. |

## Outputs

| Output | Kiểu | Khi nào phát |
| --- | --- | --- |
| `valueChange` | `EventEmitter<string>` | Khi người dùng nhập text. |
| `search` | `EventEmitter<string>` | Khi nhấn Enter hoặc click icon search. |

## Ghi chú

`search` emit keyword hiện tại, không tự debounce. Nếu gọi API tìm kiếm realtime, debounce ở component cha.

