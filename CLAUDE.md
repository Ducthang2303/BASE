# CLAUDE.md

Đọc `README.md` và `docs/refactor-theo-so-do-vung.md` trước khi sửa kiến trúc. Yêu cầu gốc là `docs/PL01.1.YCKT PM_He Thong TTQG PTDN_2026-12-01.docx`.

## Lệnh kiểm tra

```bash
dotnet build AED.sln
dotnet test AED.sln

cd src
npm run build
npm test

cd dnvvn/ung-dung-di-dong
npm run typecheck
npx expo-doctor
```

Full stack cần `.env` tạo từ `.env.example`: `docker compose up -d --build`.

## Cấu trúc bắt buộc

- Project nghiệp vụ phải nằm theo thứ tự `src/<dnvvn|htx>/<phan-mem>/<project>`. Không thêm cấp thư mục theo vùng ngoài/vùng trong; vùng là thuộc tính triển khai, ghi trong tài liệu.
- Không tạo lại project nghiệp vụ trong các thư mục tổng quát cũ như `src/services`, `src/web` hoặc `src/frontend/apps`.
- Backend dùng chung đặt trong `src/netcore/netcore.*`; frontend dùng chung đặt trong `src/shared/AED.Web.Shared`. Không chép middleware, auth hoặc DbContext vào từng API.
- Chỉ P1 Cổng thông tin doanh nghiệp có gateway. CMS, P2, P4 và P5 gọi thẳng API của mình. P3 gọi P1 qua gateway và gọi P4 trực tiếp.

## Backend

- Mọi API nghiệp vụ dùng mô hình ba lớp của `NKT.APIs/API.NghiepVu`: `Controllers` → `Interfaces/Services` → `netcore.Entities`; request/response/DTO nằm trong `Models`.
- Mỗi API là một project chạy được, có `Constants`, `Controllers`, `Extensions`, `Filters`, `Interfaces`, `Models`, `Services`, `Utils`, `DependencyInjection.cs`, `Program.cs`. Không tạo lại project `Application` hoặc `Infrastructure` riêng.
- Mỗi API phải tham chiếu `netcore.Commons`, `netcore.Entities`, `netcore.FileManager`. Không thêm `netcore.DongboHosoDvc`.
- Controller chỉ điều phối HTTP và gọi interface service; logic nghiệp vụ nằm trong `Services`.
- Response API dùng `ApiResponse<T>`. Mã lỗi theo `docs/error-codes.md`; mã mới phải bổ sung vào tài liệu này.
- Role là realm role Keycloak dạng `<svc>:<vai-tro>`, khai trong module tương ứng và `deploy/keycloak/aed-realm.json`. Dùng `[Authorize(Roles = ...)]`.
- Endpoint công khai nằm dưới `public/` và có `[AllowAnonymous]`.

## Dữ liệu

- Oracle 19c, DB-first, một schema chung `AED`. Ứng dụng không tạo/chạy migration và không có quyền DDL ở môi trường thật.
- Entity được scaffold theo DDL do DBA cấp. Giữ nguyên tên bảng/cột hiện hữu bằng `ToTable`, `HasColumnName`; không sửa cấu trúc DB từ code.
- Mỗi bảng có đúng một phân hệ được quyền ghi. Dữ liệu của phân hệ khác lấy qua API hoặc connector data diode theo thiết kế hạ tầng; không tham chiếu project backend của phân hệ khác.
- Thời gian lưu UTC, trừ cột kế thừa mà DDL/hệ cũ quy định khác.

## Frontend và mobile

- Web gọi API qua package `@aed/shared`, không dùng `fetch`/axios trực tiếp. URL runtime nằm trong `public/config.json`; không hard-code.
- Không viết script/style nội tuyến và không dùng `eval`, vì CSP của nginx sẽ chặn.
- Mobile nằm ở `src/dnvvn/ung-dung-di-dong`; tuân theo `AGENTS.md` trong đó và chỉ gọi HTTP qua `src/api.ts`.
- Mobile không có backend/CSDL riêng. Trên thiết bị chỉ lưu refresh token trong SecureStore; không tự thêm push, camera hoặc offline ngoài phạm vi YCKT.

## Package và bảo mật

- Version NuGet khai ở `src/Directory.Packages.props`; `PackageReference` trong csproj không ghi version.
- Không commit mật khẩu, secret, chuỗi kết nối thật hoặc IP nội bộ. Giá trị dev nằm trong `.env` hay file development đã gitignore.
