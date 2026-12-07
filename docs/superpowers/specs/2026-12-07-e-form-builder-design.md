# E-form builder (bản base) — thiết kế

## Mục đích
Người dùng tự cấu hình một form (trường, bước, điều kiện hiển thị), rồi form đó được hiển thị để
người khác điền; bài nộp được lưu lại để người quản lý xem. Đây là **bản base** để phát triển
tiếp; về sau sẽ chuyển lưu trữ (và phân quyền thật) lên server.

## Mục tiêu / Không làm / Thất bại nếu
- **Mục tiêu:** trọn vòng "cấu hình → xem trước → điền (nhiều bước, có điều kiện, có file) →
  lưu bài nộp → xem bài nộp" chạy được trên trình duyệt, chưa cần backend.
- **Không làm (lần này):** đăng nhập thật, chia sẻ form giữa các máy, sửa bài nộp, xuất Excel,
  điều kiện lồng nhau (AND/OR nhiều điều kiện), version form.
- **Thất bại nếu:** chuyển sang server mà phải viết lại builder/renderer, thay vì chỉ thay lớp
  lưu trữ và lớp phân quyền.

## Ràng buộc
- Next.js 16 + antd 6 theo quy ước `CLAUDE.md`: page là Server Component, antd chỉ dùng qua
  `src/shared/components/ui/`, metadata qua `buildMetadata`, đúng 1 `<h1>` mỗi trang.
- Không thêm database, state management. Không thêm thư viện mới (kéo thả dùng HTML5 gốc).

## Các hướng đã cân nhắc
- **A. Chỉ renderer, cấu hình viết trong code:** người dùng không tự cấu hình được → loại.
- **B. Builder + renderer, lưu localStorage qua một lớp lưu trữ duy nhất** ← **đã chọn**.
- **C. Như B nhưng ghi file JSON trên server:** không chạy trên hosting serverless → loại.

Người dùng chọn B, xác nhận về sau lưu trên server, và yêu cầu làm luôn: nhiều bước, ẩn/hiện
theo điều kiện, upload file, lưu bài nộp, phân quyền, kéo thả.

## Thiết kế

### Route (tất cả `noIndex`, không đưa vào sitemap — nội dung nằm ở trình duyệt từng người)
| Route | Ai vào được | Nội dung |
|---|---|---|
| `/e-form` | mọi vai trò | Danh sách form; Quản trị thấy thêm Tạo / Sửa / Xoá / Bài nộp |
| `/e-form/[id]/edit` | Quản trị | Builder: trái danh sách bước + trường, phải xem trước trực tiếp |
| `/e-form/[id]` | mọi vai trò | Điền form (nhiều bước nếu có), gửi → lưu bài nộp |
| `/e-form/[id]/submissions` | Quản trị | Bảng bài nộp, xem chi tiết, tải file đính kèm, xoá |

Page là Server Component (`<h1>`, metadata); phần tương tác là Client Component bên trong.
Thêm "E-form" vào `siteConfig.nav`.

### Dữ liệu — `src/core/types/e-form.ts`
```ts
type FieldType = 'text' | 'textarea' | 'number' | 'email' | 'date'
               | 'select' | 'radio' | 'checkbox' | 'file'
type Condition = { fieldId: string; operator: 'equals' | 'notEquals' | 'isEmpty' | 'isNotEmpty'; value?: string }
type FormField = {
  id: string; label: string; type: FieldType; required: boolean
  placeholder?: string
  options?: { label: string; value: string }[]   // select / radio / checkbox
  visibleIf?: Condition                          // không có = luôn hiện
  maxFiles?: number; maxSizeMB?: number          // file
}
type FormStep = { id: string; title: string; fields: FormField[] }
type FormSchema = { id: string; title: string; description?: string; steps: FormStep[]; createdAt: string; updatedAt: string }
type StoredFile = { name: string; size: number; type: string; dataUrl: string }
type Submission = { id: string; formId: string; values: Record<string, unknown>; submittedBy: Role; submittedAt: string }
```
- Form 1 bước = form thường (renderer không hiện thanh bước).
- **Điều kiện:** so với giá trị hiện tại của trường khác; với checkbox (nhiều giá trị) `equals`
  nghĩa là "có chọn". Trường bị ẩn không validate và **không** có trong bài nộp.
- Điều kiện chỉ được chọn trường **đứng trước** (bước trước hoặc phía trên cùng bước). Nếu sắp xếp
  lại làm trường điều kiện nằm sau, builder hiện cảnh báo. Ẩn theo chuỗi: A phụ thuộc B đang ẩn → A ẩn.

### Lưu trữ — `src/core/services/e-form.ts`
API **bất đồng bộ** (trả `Promise`): `listForms`, `getForm`, `saveForm`, `deleteForm`,
`listSubmissions(formId)`, `saveSubmission`, `deleteSubmission`. Xoá form xoá luôn bài nộp.
Chuyển server = viết lại riêng file này. Đọc chỉ phía client sau khi mount (tránh lệch hydrate).

**File đính kèm:** lưu dạng data URL trong bài nộp. localStorage chỉ ~5MB, nên mặc định
mỗi file ≤ 1MB, ≤ 3 file/trường; lỗi hết dung lượng báo rõ cho người dùng. Khi lên server,
file sẽ được tải lên kho riêng và bài nộp chỉ giữ đường dẫn.

### Phân quyền — `src/core/utils/helpers/e-form-permissions.ts`
- Vai trò: `admin` (Quản trị: tạo/sửa/xoá form, xem/xoá bài nộp) và `user` (Người điền:
  xem danh sách, điền form).
- `can(role, action)` là nơi duy nhất định nghĩa quyền; component chỉ gọi hàm này.
- **Đây là phân quyền mô phỏng:** vai trò chọn bằng công tắc trên header, lưu localStorage,
  chỉ chặn ở giao diện. Khi có server + đăng nhập, vai trò lấy từ phiên đăng nhập và kiểm tra
  lại ở server; `can()` giữ nguyên.

### Component — `src/features/e-form/`
- `RoleProvider` + `RoleSwitcher` — context vai trò, công tắc trên header.
- `RequireRole` — chặn trang khi thiếu quyền (hiện thông báo thay vì nội dung).
- `FormList` — danh sách form, thao tác theo quyền.
- `FieldPalette` — bảng loại trường bên trái: kéo thả vào vị trí bất kỳ trong bước, hoặc bấm để
  chèn sau trường đang chọn. Builder bố cục 3 cột: bảng loại trường | form | xem trước.
- `FormBuilder` — sửa tiêu đề/mô tả; thêm/xoá/đổi tên bước; thêm trường theo loại; **kéo thả**
  để sắp xếp trường trong bước và chuyển trường sang bước khác (HTML5 drag & drop, kèm nút ↑ ↓
  cho bàn phím/màn hình cảm ứng); panel sửa trường: nhãn, placeholder, bắt buộc, lựa chọn,
  giới hạn file, điều kiện hiển thị. Xem trước dùng chính `FormRenderer`.
- `FormRenderer` — vẽ antd `Form` + `Steps`; validate theo bước trước khi sang bước sau;
  tính trường hiện/ẩn theo giá trị đang nhập; trả `onSubmit(values)` đã lọc trường ẩn.
- `SubmissionList` — bảng bài nộp, xem chi tiết (nhãn → giá trị), tải file.

antd dùng qua `src/shared/components/ui/antd.ts` (bổ sung re-export).

## Để lại cho người dựng quyết
Bố cục chi tiết, câu chữ, cách sinh `id` (`crypto.randomUUID()`), trạng thái rỗng / không tìm
thấy, form mẫu tạo sẵn để thử.
