# AppPaginationComponent

Reusable pagination component implemented from Figma node `10231:4020`.

## Selector

```html
<app-pagination></app-pagination>
```

## Usage

```html
<app-pagination
  [total]="totalRows"
  [pageIndex]="pageIndex"
  [pageSize]="pageSize"
  [pageSizeOptions]="pageSizeOptions"
  (pageIndexChange)="goToPage($event)"
  (pageSizeChange)="setPageSize($event)">
</app-pagination>
```

## Inputs

| Input | Type | Default | Description |
|---|---:|---:|---|
| `total` | `number` | `0` | Total number of records. |
| `pageIndex` | `number` | `1` | Current page, 1-based. |
| `pageSize` | `number` | `10` | Records per page. |
| `pageSizeOptions` | `number[]` | `[10, 20, 50, 100]` | Options shown in the page-size dropdown. |
| `showTotal` | `boolean` | `true` | Show the total records block. |
| `showJump` | `boolean` | `true` | Show the “Đi đến” jump input. |

## Outputs

| Output | Type | Description |
|---|---:|---|
| `pageIndexChange` | `EventEmitter<number>` | Emits when the user changes page. |
| `pageSizeChange` | `EventEmitter<number>` | Emits when the user selects a new page size. |

## Behavior

- Page numbers use the Figma states: default gray, selected red highlight, disabled navigation gray.
- Ellipsis is generated automatically when `totalPages > 7`.
- Page-size dropdown opens above the trigger and keeps the selected item highlighted.
- The “Đi đến” input uses `appNumberOnly` and submits on `Enter`.

## Assets

Pagination icons are stored in `public/icons/pagination`:

| Asset | Purpose |
|---|---|
| `page-prev.svg` | Previous page navigation icon from Figma. |
| `page-next.svg` | Next page navigation icon from Figma. |
| `arrow-down.svg` | Page-size closed state icon. |
| `arrow-up.svg` | Page-size open state icon. |
