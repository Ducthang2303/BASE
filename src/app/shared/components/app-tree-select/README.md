# Hướng dẫn sử dụng Component Tree Select (`app-tree-select`)

Component **Tree Select** được thiết kế để hiển thị dữ liệu phân cấp (cây) trong một giao diện danh sách, hỗ trợ tính năng tìm kiếm, lựa chọn node, và các hành động bổ trợ tương ứng với từng node. Giao diện được xây dựng chuẩn theo thiết kế trên Figma.

## 1. Import Module

Đảm bảo component `AppTreeSelectComponent` đã được khai báo và export trong `SharedModule` của bạn:

```typescript
import { AppTreeSelectComponent } from './components/app-tree-select/app-tree-select.component';

@NgModule({
  declarations: [
    // ...
    AppTreeSelectComponent
  ],
  exports: [
    // ...
    AppTreeSelectComponent
  ]
})
export class SharedModule { }
```

## 2. Interface Dữ liệu (`TreeSelectNode`)

Dữ liệu truyền vào component phải tuân theo interface sau:

```typescript
export interface TreeSelectNode {
  id: string | number;
  label: string;
  children?: TreeSelectNode[];
  expanded?: boolean; // Mở rộng node mặc định
  selected?: boolean; // Đánh dấu node đang được chọn
  disabled?: boolean; // Vô hiệu hóa node
  hasAction?: boolean; // Hiển thị icon hành động (more vertical) khi hover
}
```

## 3. Cách sử dụng (Usage)

Trong template HTML của bạn, gọi component `<app-tree-select>`:

```html
<app-tree-select
  [nodes]="myTreeData"
  placeholder="Tìm kiếm phòng ban..."
  [searchable]="true"
  (nodeSelect)="onNodeSelected($event)"
  (nodeActionClick)="onNodeAction($event)">
</app-tree-select>
```

Trong file TypeScript của component cha:

```typescript
import { Component } from '@angular/core';
import { TreeSelectNode } from 'src/app/shared/components/app-tree-select/app-tree-select.component';

@Component({
  selector: 'app-my-page',
  templateUrl: './my-page.component.html'
})
export class MyPageComponent {
  // Dữ liệu mẫu
  myTreeData: TreeSelectNode[] = [
    {
      id: 1,
      label: 'Cục Hậu cần - Kỹ thuật',
      expanded: true,
      children: [
        { id: 11, label: 'Phòng Vận tải', hasAction: true },
        { id: 12, label: 'Kho Kỹ thuật', hasAction: true }
      ]
    },
    {
      id: 2,
      label: 'Ban Quân huấn',
      children: [
        { id: 21, label: 'Bộ phận 1' }
      ]
    }
  ];

  onNodeSelected(node: TreeSelectNode): void {
    console.log('Node được chọn:', node);
  }

  onNodeAction(node: TreeSelectNode): void {
    console.log('Click vào action của node:', node);
    // Mở dropdown menu hoặc thực hiện hành động khác
  }
}
```

## 4. Các tham số (Inputs / Outputs)

### Inputs
| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[nodes]` | `TreeSelectNode[]` | `[]` | Mảng dữ liệu cây cần hiển thị. |
| `[placeholder]` | `string` | `'Tìm kiếm'` | Chữ hiển thị mờ trong ô input tìm kiếm. |
| `[searchable]` | `boolean` | `true` | Cho phép hiển thị ô tìm kiếm hay không. |

### Outputs
| Sự kiện | Payload | Mô tả |
| :--- | :--- | :--- |
| `(nodeSelect)` | `TreeSelectNode` | Bắn ra sự kiện khi người dùng click chọn một node (không bị disabled). Tự động bỏ chọn các node khác (Single select). |
| `(nodeActionClick)`| `TreeSelectNode` | Bắn ra sự kiện khi người dùng click vào icon hành động (3 chấm dọc) ở góc phải của node. |

## 5. Đặc điểm Thiết kế (Design Specs)
- **Kích thước:** Chiều rộng tối đa `338px`, chiều cao tối đa `876px`. Tự động xuất hiện thanh cuộn (`scrollbar`) nếu vượt quá kích thước.
- **Thụt lề (Indentation):** Mỗi cấp độ (level) tự động thụt lề vào `24px`.
- **Trạng thái Hover:** Khi di chuột qua node, nền sẽ đổi sang màu xám nhạt và icon Action sẽ hiện lên (nếu `hasAction = true`).
- **Tìm kiếm:** Tính năng tìm kiếm tự động mở rộng (`expanded`) tất cả các node cha có chứa kết quả phù hợp. Mặc định component sử dụng `app-input` có sẵn trong dự án.
