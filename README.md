# web — Base code Angular quản trị

Base dùng chung cho app quản trị: Angular 19 · ng-zorro-antd 19 · NgRx 19. Cấu trúc và quy ước theo `CONVENTION.md` của dự án tham chiếu `bttm-quan-huan/front-end`, đã bỏ toàn bộ nghiệp vụ. Quy tắc làm việc rút gọn nằm trong `CLAUDE.md`.

## Yêu cầu môi trường

| Công cụ | Phiên bản |
|---|---|
| Node.js | ≥ 20 LTS |
| npm | ≥ 10 |
| Angular CLI | 19.x (dùng qua `npx ng`) |
| TypeScript | ~5.5 |

Không cần internet khi chạy: không dùng CDN, không Google Fonts (font Arial của hệ thống).

## Lệnh

```bash
npm install
npm start                                   # dev server http://localhost:21080
npm run build                               # build production → dist/web
npx ng build --configuration development    # build dev
npx ng build --configuration lan            # build cho mạng nội bộ (API cùng origin)
npm run format                              # Prettier cho src/**/*.{ts,html}
```

## Cấu hình environment

| File | Dùng cho | `apiBaseUrl` | `useMock` |
|---|---|---|---|
| `src/environments/environment.ts` | dev (`ng serve`) | `http://localhost:5000` | `true` |
| `src/environments/environment.prod.ts` | `--configuration production` | điền URL backend | `false` |
| `src/environments/environment.lan.ts` | `--configuration lan` | `''` (cùng origin) | `false` |

**`useMock`**: `true` thì đăng nhập, thông tin người dùng, quyền và danh sách người dùng đều lấy dữ liệu mẫu trong bộ nhớ, không gọi HTTP (xem `core/utils/mock/mock-data.ts` và `ql-nguoi-dung.service.ts`). Khi có backend: đặt `useMock: false` và điền `apiBaseUrl`.

## Tài khoản mock

| Tên đăng nhập | Mật khẩu | Vai trò |
|---|---|---|
| `admin` | `admin@123` | admin (có toàn bộ quyền) |

Token mock là JWT giả, không ký, hết hạn sau 8 giờ. Trong page Quản lý người dùng, thử thêm một tài khoản trùng tên đăng nhập sẽ thấy nhánh `succeeded = false`.

## Cách thêm page mới

1. Tạo thư mục `src/app/pages/<nhom>/<ten-page>/` gồm `<ten-page>.component.ts|html|scss`. Component là standalone, `imports: [SharedModule]`, `extends BaseComponent`. Nếu cần thì thêm `<ten-page>.service.ts` (gọi qua `GenericEndpointService`) và `<ten-page>.model.ts`.
2. Khai báo URL API trong `core/constants/api-endpoints.constants.ts` và mã quyền trong `core/constants/permissions.constants.ts`.
3. Khai báo route trong `pages/components.route.ts` theo mẫu:
   ```ts
   {
     path: '<nhom>/<ten-page>',
     canActivate: [AuthGuard],
     loadComponent: () => import('./<nhom>/<ten-page>/<ten-page>.component').then((m) => m.TenPageComponent),
     data: { title: 'Tiêu đề trang', permissions: [P.MA_QUYEN] },
   }
   ```
   `data.title` là tiêu đề tab (do AppTitleService tự đặt) và dùng cho breadcrumb. Thiếu quyền thì người dùng bị chuyển tới `/forbidden`.
4. Thêm mục menu trong `layouts/sidebar/menu.config.ts` với cùng `permissions`. Mục mà người dùng không có quyền sẽ tự ẩn.
5. Page mẫu đầy đủ pattern danh sách: `pages/quan-tri-he-thong/ql-nguoi-dung/`.

## Khác biệt so với dự án tham chiếu

| # | Dự án tham chiếu | Base này |
|---|---|---|
| 1 | Bootstrap `AppModule` nhưng vẫn có `app.config.ts` khai báo trùng providers và interceptor (không dùng) | Chỉ `AppModule` khai báo providers, không có `app.config.ts` |
| 2 | Interceptor có hai bản (class và hàm), kèm `fnLoaderInterceptor` không dùng | Đăng ký đúng một lần: `ResponseNormalizeInterceptor`, `AuthInterceptor` (gắn Bearer, 401 → logout). Overlay chỉ bật khi gọi `loader.show()` |
| 3 | `index.html` `lang="en"`, Google Fonts (Inter) | `lang="vi"`, title `web`, không link ngoài, font Arial hệ thống |
| 4 | Route `login` trỏ nhầm `HomeComponent`; `**` redirect về trang chủ; route eager, `app.routes.ts` và `components.route.ts` không dùng | `login` → `LoginComponent`; `**` → trang NotFound; có `/forbidden`; page lazy-load qua `components.route.ts` |
| 5 | Import `date-fns/locale/vi` nhưng không khai báo `date-fns` | Khai báo `date-fns@^2.30.0` (khớp peer của ng-zorro 19) |
| 6 | Đăng ký 25 icon ant-design | Chỉ `menu` và `logout` (icon nội bộ của ng-zorro do thư viện tự đăng ký) |
| 7 | `AuthGuard` không kiểm tra quyền; `hasPermission` luôn `true` | `AuthGuard` kiểm tra `data.permissions` → `/forbidden`; admin vượt qua mọi quyền; sidebar ẩn/hiện theo quyền |
| 8 | Page là component `standalone: false` khai báo trong AppModule | Page standalone + `loadComponent`; AppComponent và layout vẫn `standalone: false` |
| 9 | Hằng số `API`; một số URL hardcode trong service | `API_ENDPOINTS` là nơi duy nhất chứa URL |
| 10 | ~84 chỗ `any`; ~150 mã hex trong SCSS component; constructor DI | Không `any`; mọi màu dùng token (màu chưa có trong bảng Figma được thêm vào nhóm `ext-*` của `_color-tokens.scss`, giữ nguyên giá trị); `inject()` + `readonly` |
| 11 | `LowercaseUrlSerializer` chỉ khai báo trong `app.config.ts` (không có tác dụng) | Đăng ký trong AppModule. Lưu ý: viết thường toàn bộ URL, kể cả query param |
| 12 | Header/sidebar gắn quy trình nghiệp vụ, logo đơn vị | Header gọn (logo trung tính `public/logo.svg`, tên app, đăng xuất); sidebar dùng `nz-menu` từ mảng cấu hình |
| 13 | `app-tree-select` trỏ tới icon không tồn tại (`more-vertical.svg`) | Dùng `/icons/common/more.svg` |
| 14 | `theme.less` khai báo biến TRƯỚC `@import` ng-zorro → mặc định ng-zorro đè lên, override màu không có tác dụng | Import ng-zorro trước, khai báo biến sau → theme đỏ áp dụng thật |
| 15 | Có playwright, apexcharts, onlyoffice, maintenance-banner, Dockerfile, certs, script deploy, `cli.analytics` | Không mang sang |

`ng serve` mặc định dùng cổng 21080 (`npm start`). Nếu cổng bận, chạy `npx ng serve --port <cổng khác>`.
