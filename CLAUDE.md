# CLAUDE.md — base Angular 19 (ng-zorro 19, NgRx 19)

## Cấu trúc & path alias
```
src/app/core/      guard, models, services, constants (api-endpoints, permissions), utils (constants, helpers, interceptors, mock)
src/app/layouts/   layout (shell + overlay loader), header, sidebar (menu.config.ts)
src/app/shared/    SharedModule, common/base.component.ts, components/, directive/, pipe/
src/app/pages/     page lazy-load; khai báo trong pages/components.route.ts
src/styles/        _color-tokens, _variables, partial dùng chung; src/theme.less = token ng-zorro
public/            icon, ảnh, logo (nguồn icon DUY NHẤT)
```
Alias: `@core/*`, `@layouts/*`, `@environment/*`, `@/*` (= `src/*`). SCSS: `@use 'variables' as *; @use 'color-tokens' as color;` (đã có includePaths).

Providers chỉ khai báo trong `app.module.ts` (không có app.config.ts). Page là component standalone, `imports: [SharedModule]`, kế thừa `BaseComponent`, DI dùng `inject()` + `readonly`. Không `any`, dùng `interface`.

## Shared component bắt buộc (không dùng raw HTML)
| Dùng | Thay cho |
|---|---|
| `<app-button>` | `<button>` |
| `<app-input>` | `<input type="text">` |
| `<app-textarea>` | `<textarea>` |
| `<app-select>` | `<select>` |
| `<app-modal>` | overlay tự tạo |
| `<app-search>` | `<input type="search">` |
| `<app-input-date>` | `<input type="date">` |
| `<app-pagination>` | phân trang tự viết |
| `<app-modal-confirm>` | confirm xoá/hành động khó hoàn tác |

Đọc file `.md` cạnh từng component trước khi dùng.

**app-modal:** nội dung đặt trong `<ng-template #modalBody>` (đặt trực tiếp sẽ không render); footer riêng dùng `<ng-template #modalFooter>`, footer mặc định truyền `submitText`, `cancelText`, `[isLoading]`, `[showDraftButton]="false"`; dùng `[(isVisible)]` + `(cancel)` để đóng.

## Variant `<app-button>`
- `primary`: hành động chính, mỗi khu vực chỉ MỘT (Lưu, Thêm mới, Gửi).
- `primary-outline`: hành động quan trọng thứ hai (Lưu nháp, Xuất file).
- `secondary`: phụ / thoát (Huỷ, Đóng, Làm mới, Sửa trong dòng).
- `outline-danger`, `secondary-danger`: tiêu cực / khó hoàn tác (Xoá, Từ chối).
- `text`: dạng link. `ghost` + `buttonType="icon"`: nút chỉ icon, bắt buộc `ariaLabel`.
- `type="submit"` chỉ cho nút gửi form thật.
- Không đặt `class`/`buttonClass` trên `<app-button>` để căn lề: hai input này THAY class theo variant. Bọc bằng `div` nếu cần.

## Màu & icon
- Màu lấy từ `src/styles/_color-tokens.scss` (`color.$primary`, `color.$color-error`...). Không hardcode hex trong component; màu mới thì thêm token.
- Icon/ảnh chỉ lấy từ `public/` (`<img src="/icons/...">`). Icon ant-design chỉ đăng ký cái thực sự dùng trong `NzIconModule.forRoot` (app.module.ts).
- Font: Arial (hệ thống). Không CDN, không Google Fonts.

## Loading State
- Mỗi component có `isLoading` cục bộ: `true` trước call, `false` ở cả `next` và `error`.
- Overlay toàn màn hình = `LoaderService.show()/hide()` gọi TƯỜNG MINH, không có interceptor tự bật. Chỉ dùng cho thao tác người dùng chủ động và lâu (lưu, import...), không dùng cho request nền.
- `show()`/`hide()` cân bằng ở MỌI nhánh (`next` kể cả `succeeded === false`/return sớm, `error`). Layout `reset()` khi điều hướng chỉ là lưới an toàn.

## API Response
- Wrapper `BaseResponse<T>`: `{ succeeded, errors, data, message, statusCode }`.
- Phân biệt thành công/thất bại bằng `succeeded`. KHÔNG check `statusCode` (mã ứng dụng, không phải HTTP).
- `succeeded === false` → toast lỗi từ `errors` (`this.showResponseError(res)` trong BaseComponent).
- `error` callback chỉ cho lỗi mạng/500; 401 do AuthInterceptor xử lý (logout).

## URL API
Chỉ khai báo trong `src/app/core/constants/api-endpoints.constants.ts` (`API_ENDPOINTS`). Gọi qua `GenericEndpointService` (getList/getDetail/saveOrUpdate/delete). Khi `environment.useMock` = true, service trả dữ liệu mẫu thay vì gọi HTTP.

## Thêm page mới
1. Tạo `src/app/pages/<nhom>/<ten-page>/` gồm `.component.ts|html|scss` (+ `.service.ts`, `.model.ts` nếu cần); component standalone, `imports: [SharedModule]`, `extends BaseComponent`.
2. Thêm URL vào `API_ENDPOINTS`, mã quyền vào `P` (`permissions.constants.ts`).
3. Khai báo route trong `pages/components.route.ts`: `loadComponent`, `canActivate: [AuthGuard]`, `data: { title, permissions: [P.X] }`.
4. Thêm mục menu trong `layouts/sidebar/menu.config.ts` (cùng `permissions`).
5. Mẫu đầy đủ: `pages/quan-tri-he-thong/ql-nguoi-dung/`.

## Lệnh
- `npm start` — dev server http://localhost:21080
- `npm run build` (production) · `npx ng build --configuration development|lan`
- `npm run format` — Prettier (không chấm phẩy, nháy đơn)
