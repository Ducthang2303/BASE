# Mã lỗi

Mã lỗi có dạng `<MODULE>_<HTTP status>_<MÔ_TẢ>`. Mã dùng chung (`SYS_`) nằm ở `AED.Contracts/Errors/CommonErrors.cs`. Mã riêng của mỗi phần mềm đặt trong service đó với MODULE tương ứng (`CONGDN_`, `DNNVV_`, `CONGHTX_`, `CSDLHTX_`; P3 không có backend nên không có mã riêng) và phải ghi vào bảng dưới.

FE dựa vào `code` để xử lý, còn `message` là câu hiển thị cho người dùng. Đã phát hành thì không đổi nghĩa của mã.

## Dùng chung

| Mã | HTTP | Khi nào |
|---|---|---|
| `SYS_400_VALIDATION` | 400 | Dữ liệu gửi lên sai; `data` là `{ trường: [lỗi] }` |
| `SYS_401_UNAUTHENTICATED` | 401 | Không có token hoặc token không hợp lệ |
| `SYS_401_TOKEN_EXPIRED` | 401 | Token hết hạn |
| `SYS_403_FORBIDDEN` | 403 | Đã đăng nhập nhưng thiếu vai trò |
| `SYS_404_NOT_FOUND` | 404 | Không tìm thấy bản ghi |
| `SYS_409_CONCURRENCY` | 409 | Bản ghi đã bị người khác sửa |
| `SYS_409_DUPLICATE_KEY` | 409 | Trùng unique key trên Oracle |
| `SYS_429_TOO_MANY_REQUESTS` | 429 | Vượt giới hạn tần suất ở gateway |
| `SYS_500_INTERNAL_ERROR` | 500 | Lỗi chưa xử lý (chi tiết chỉ có trong log) |

Gateway trả 502/503 không kèm body khi service phía sau không chạy. FE nhận lỗi này dưới dạng `HTTP_502` / `HTTP_503`.

## Riêng từng phần mềm

| Mã | HTTP | Khi nào |
|---|---|---|
| | | |
