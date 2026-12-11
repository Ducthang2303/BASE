# CLAUDE.md

Đọc README.md trước: nó có bảng 5 phần mềm, cách chạy, quy ước và bảng đối chiếu YCKT. Yêu cầu gốc là `docs/PL01.1.YCKT PM_He Thong TTQG PTDN_2026-12-01.docx`. Các luật dưới đây là bắt buộc.

## Lệnh

```bash
dotnet build AED.sln && dotnet test AED.sln
dotnet test src/services/congdn-service/CongDnService.Tests --filter "FullyQualifiedName~SystemEndpoints"
cd src/frontend && npm run build && npm test        # build = tsc + vite build từng app
cd src/mobile && npm run typecheck && npx expo-doctor
docker compose up -d --build                         # cần .env (từ .env.example)
```

## Luật

- **Một service là trọn một phần mềm.** Không tách service theo vai trò người dùng. P3 (mobile) không có service: thiếu API thì thêm vào service của P1, P2 hoặc P4.
- **Phân quyền**: role là realm role Keycloak dạng `<svc>:<vai-trò>`, khai ở `<Svc>Module.Roles` **và** `deploy/keycloak/aed-realm.json`. Dùng `[Authorize(Roles = <Svc>Module.Roles.X)]`. Không dùng role không có tiền tố, vì quyền truy cập phần mềm dựa vào tiền tố đó.
- **Service chỉ ghi vào schema của mình.** Dữ liệu của phần mềm khác lấy qua API của nó (qua gateway). Không tham chiếu project của service khác.
- **Code dùng chung** đặt trong `src/shared/AED.*`. Không chép middleware, BaseDbContext hay auth vào từng service.
- **Use case = handler**, đặt ở `Commands/<Tên>/` hoặc `Queries/<Tên>/`. Không dùng MediatR, không tạo interface cho handler. Controller chỉ gọi handler.
- **Response** luôn là `ApiResponse<T>`. Mã lỗi theo `docs/error-codes.md`; mã mới phải ghi vào file đó.
- **Route** bắt đầu bằng `<Svc>Module.RoutePrefix`. Endpoint công khai đặt dưới `public/` và có `[AllowAnonymous]`; nếu thiếu một trong hai thì gateway hoặc service sẽ chặn.
- **Bảng có sẵn của hệ thống cũ**: map nguyên trạng bằng `ToTable(tên, schema cũ, t => t.ExcludeFromMigrations())` + `HasColumnName`. Không sửa cấu trúc bảng cũ qua migration. Ngoài Development, migration ra script cho DBA duyệt, không tự chạy (README, mục "Kế thừa schema Oracle có sẵn").
- **Thời gian** lưu UTC; riêng cột của bảng cũ thì giữ theo cách hệ thống cũ đang lưu.
- **Package**: version khai báo ở `src/Directory.Packages.props`; csproj ghi `<PackageReference Include="..." />` không kèm version. Dùng bản mới nhất còn được hỗ trợ (YCKT 3.7.4). .NET giữ ở 10 cho tới khi Oracle.EntityFrameworkCore hỗ trợ EF Core 11.
- **FE web**: gọi API qua `api` của `@aed/shared`, không dùng fetch/axios trực tiếp. Không hard-code URL; URL nằm trong `public/config.json`. Không viết `<script>` hay `<style>` nội tuyến, không dùng `eval`, vì CSP của nginx sẽ chặn.
- **Mobile** (`src/mobile`): theo `src/mobile/AGENTS.md`. Chỉ gọi API qua `src/api.ts`. Trên máy chỉ lưu refresh token trong SecureStore. Không thêm push, camera hay chế độ offline (ngoài phạm vi YCKT).
- **Không commit bí mật**: mật khẩu, chuỗi kết nối thật, IP nội bộ. Giá trị dev nằm trong `.env` (gitignore) hoặc `appsettings.Development.json` (gitignore).
